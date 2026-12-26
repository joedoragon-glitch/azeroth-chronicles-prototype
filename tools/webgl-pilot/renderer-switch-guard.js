/* Primary PixiJS/WebGL2 renderer controller with independent Canvas fallback.
 * Manual Canvas-to-WebGL2 selection has a 15-second Keep/Revert trial;
 * default startup and recovery use separate guarded paths.
 * A dedicated Canvas surface remains available alongside WebGL2.
 * Renderer selection alone does not establish FPS or device acceptance.
 */
(function(root){
  'use strict';
  const PREFERENCE_KEY='azeroth-renderer-choice-v1';
  const PENDING_KEY='azeroth-renderer-trial-pending-v1';
  const DURATION_MS=15000;
  const RECOVERY_HOLD_KEY='azeroth-webgl2-recovery-hold-v1';
  const RECOVERY_EVIDENCE_KEY='azeroth-webgl2-recovery-evidence-v1';
  const PRIMARY_DEFAULT_MIGRATION_KEY='azeroth-renderer-webgl-primary-v1';
  const RECOVERY_BACKOFF_MS=[5000,20000];
  const defaultMode='canvas2d';
  const read=(storage,key)=>{
    try{return storage?.getItem(key)??null;}catch(_){return null;}
  };
  const write=(storage,key,value)=>{
    try{if(!storage?.setItem)return false;storage.setItem(key,value);return true;}catch(_){return false;}
  };
  const remove=(storage,key)=>{
    try{if(!storage?.removeItem)return false;storage.removeItem(key);return true;}catch(_){return false;}
  };
  // Only fixed codes and bounded renderer facts enter diagnostics. Never copy
  // arbitrary localStorage values or campaign/browser identity into reports.
  function holdReason(storage){
    const value=read(storage,RECOVERY_HOLD_KEY);
    return !value?'':value==='interrupted-restore'||value==='repeated-failures'
      ? value:'unknown-recovery-hold';
  }
  function failureSnapshot(input){
    if(!input||typeof input!=='object')return null;
    const bounded=(v,max)=>typeof v==='string'?v.slice(0,max):'';
    const count=n=>Number.isFinite(n)&&n>=0?Math.round(n):0;
    return Object.freeze({
      type:bounded(input.type,64),stage:bounded(input.stage,64),
      message:bounded(input.message,240),
      timestampMs:Number.isFinite(input.timestampMs)?input.timestampMs:null,
      resources:input.resources&&typeof input.resources==='object'?{
        proceduralTextures:count(input.resources.proceduralTextures),
        proceduralBytes:count(input.resources.proceduralBytes),
        loadedTextures:count(input.resources.loadedTextures)
      }:null
    });
  }
  function recoveryEvidence(storage){
    const raw=read(storage,RECOVERY_EVIDENCE_KEY);
    if(!raw||raw.length>4096)return {};
    try{
      const saved=JSON.parse(raw);
      if(saved?.version!==1)return {};
      return {firstFailure:failureSnapshot(saved.firstFailure),
        lastFailure:failureSnapshot(saved.lastFailure)};
    }catch(_){return {};}
  }
  function startupChoice(storage){
    // Interrupted trial or crash: discard WebGL preference before initializing
    // ANY graphics contexts. A failed trial can never strand a player.
    if(read(storage,PENDING_KEY)==='pending'){
      // Never force a new GPU boot on the heels of an interrupted GPU trial
      // or confirmed restore. Consume this rollout safely on Canvas instead.
      write(storage,PRIMARY_DEFAULT_MIGRATION_KEY,'applied');
      // A confirmed restoration can crash while preparing. Quarantine that
      // automatic boot without erasing the owner's previously saved choice.
      if(read(storage,PREFERENCE_KEY)==='webgl2'){
        write(storage,RECOVERY_HOLD_KEY,'interrupted-restore');
        remove(storage,PENDING_KEY);
        return {renderer:defaultMode,reason:'confirmed-recovery-quarantined'};
      }
      write(storage,PREFERENCE_KEY,defaultMode);
      remove(storage,PENDING_KEY);
      return {renderer:defaultMode,reason:'interrupted-trial'};
    }
    // One-time rollout: the upgraded release supersedes any old Canvas
    // preference, but later manual choices remain authoritative. A crash
    // quarantine is never cleared just to enforce the new primary renderer.
    let migrated=false;
    if(read(storage,PRIMARY_DEFAULT_MIGRATION_KEY)!=='applied' &&
       write(storage,PREFERENCE_KEY,'webgl2'))
      migrated=write(storage,PRIMARY_DEFAULT_MIGRATION_KEY,'applied');
    const saved=read(storage,PREFERENCE_KEY);
    const quarantined=read(storage,RECOVERY_HOLD_KEY);
    return {
      renderer:saved==='webgl2'&&!quarantined?'webgl2':defaultMode,
      reason:saved==='webgl2'
        ? quarantined?'confirmed-recovery-quarantined':
          migrated?'primary-default-migration':'confirmed-preference'
        : 'canvas-default'
    };
  }
  function armConfirmedBoot(storage) {
    // Only attempt a saved WebGL choice if a crash-recovery marker can be
    // stored BEFORE creating the GPU context. Otherwise boot with Canvas.
    if(read(storage,PREFERENCE_KEY)!=='webgl2'||
       read(storage,PENDING_KEY)==='pending')return false;
    return write(storage,PENDING_KEY,'pending');
  }
  function finishConfirmedBoot(storage){
    // The integration must call this only after its first COMPLETE, validated
    // WebGL scene frame and accessible DOM settings are visible.
    if(read(storage,PREFERENCE_KEY)!=='webgl2'||
       read(storage,PENDING_KEY)!=='pending')return false;
    return remove(storage,PENDING_KEY);
  }
  function create({
    storage=null,
    startupDecision=null,
    prepareWebGL,
    showWebGL,
    showCanvas,
    notify=()=>{},
    getFailureDetails=()=>null,
    canRecover=()=>true,
    now=()=>performance.now(),
    schedule=(callback,ms)=>setTimeout(callback,ms),
    unschedule=timer=>clearTimeout(timer)
  }={}){
    if(typeof prepareWebGL!=='function'||typeof showWebGL!=='function'||
       typeof showCanvas!=='function')
      throw Error('WebGL preparation, atomic reveal, and reliable Canvas fallback hooks are required');
    let mode='canvas2d',phase='canvas',deadline=0,timer=null,serial=0,closed=false;
    const initialHold=holdReason(storage);
    const initialDecision=Object.freeze({
      renderer:startupDecision?.renderer==='webgl2'?'webgl2':defaultMode,
      reason:initialHold?'confirmed-recovery-quarantined':
        ['primary-default-migration','confirmed-preference','canvas-default','interrupted-trial']
          .includes(startupDecision?.reason)?startupDecision.reason:'canvas-default',
      recoveryHoldReason:initialHold
    });
    const savedEvidence=recoveryEvidence(storage);
    let lastFallbackReason=initialHold?'confirmed-recovery-quarantined':
      initialDecision.reason==='interrupted-trial'?'interrupted-trial':'';
    let lastFailure=savedEvidence.lastFailure||null;
    let firstFailure=savedEvidence.firstFailure||null;
    function retainEvidence(){
      write(storage,RECOVERY_EVIDENCE_KEY,JSON.stringify({version:1,firstFailure,lastFailure}));
    }
    let hidden=false,restoringConfirmed=false,recoveryPending=false,recoveringLive=false,
      recoveryAttempts=0,recoveryDue=0,
      recoveryPaused=!!read(storage,RECOVERY_HOLD_KEY);
    const failures=new Set([
      'webgl-preparation-failed','confirmed-webgl-preparation-failed',
      'webgl-error','confirmed-webgl-error','webgl-context-or-render-failure',
      'confirmed-webgl-boot-not-acknowledged','webgl-persistence-unavailable'
    ]);
    function recordFailure(reason,detail){
      if(!failures.has(reason))return;
      const input=detail&&typeof detail==='object'?detail:{};
      const defaults={
        'webgl-preparation-failed':'preparation-failed',
        'confirmed-webgl-preparation-failed':'preparation-failed',
        'webgl-context-or-render-failure':'unknown-webgl-failure'
      };
      lastFailure=failureSnapshot({
        ...input,
        type:input.type||defaults[reason]||'renderer-failure',
        stage:input.stage||reason,message:input.message||reason,
        timestampMs:Number.isFinite(input.timestampMs)?input.timestampMs:Date.now()
      });
      if(!firstFailure)firstFailure=lastFailure;
      retainEvidence();
    }

    function remaining(){
      return phase==='trial'?Math.max(0,Math.ceil((deadline-now())/1000)):0;
    }
    function snapshot(reason=''){
      return Object.freeze({
        mode,phase,secondsRemaining:remaining(),reason,lastFallbackReason,lastFailure,
        firstFailure,startupDecision:initialDecision,recoveryHoldReason:holdReason(storage),
        preferredRenderer:read(storage,PREFERENCE_KEY)==='webgl2'?'webgl2':defaultMode,
        recoveryPending,recoveryAttempts,recoveryPaused
      });
    }
    function announce(reason=''){notify(snapshot(reason));}
    function clearTimer(){
      if(timer!==null){unschedule(timer);timer=null;}
    }
    function persistCanvas(){
      write(storage,PREFERENCE_KEY,defaultMode);
      remove(storage,PENDING_KEY);
      remove(storage,RECOVERY_HOLD_KEY);
      recoveryPending=false;recoveryPaused=false;recoveryAttempts=0;
    }
    function fallback(reason='manual-revert',details=null){
      if(closed) return false;
      // The player has already explicitly confirmed PixiJS. A transient
      // renderer failure changes the ACTIVE renderer, not that preference.
      const keepChoice=(
        (phase==='confirmed' && mode==='webgl2') || restoringConfirmed
      ) && read(storage,PREFERENCE_KEY)==='webgl2' &&
        reason!=='user-chose-canvas';
      recordFailure(reason,details);
      ++serial;clearTimer();
      // Canvas owns an independent 2D surface. The integration hook MUST
      // expose it before destroying/hiding the failing GPU canvas.
      try{showCanvas(reason);}finally{
        if(keepChoice){
          remove(storage,PENDING_KEY);
          if(recoveryAttempts>=RECOVERY_BACKOFF_MS.length){
            recoveryPending=false;recoveryPaused=true;
            // A subsequent reload must not start another automatic boot loop.
            write(storage,RECOVERY_HOLD_KEY,'repeated-failures');
          }else{
            recoveryPending=true;recoveryPaused=false;
            recoveryDue=now()+RECOVERY_BACKOFF_MS[recoveryAttempts];
          }
        }else persistCanvas();
        recoveringLive=false;restoringConfirmed=false;
        phase='canvas';mode=defaultMode;deadline=0;
        lastFallbackReason=reason;
        announce(keepChoice
          ? recoveryPaused?'webgl-recovery-paused':'webgl-recovery-pending'
          : reason);
      }
      return true;
    }
    function pulse(){
      timer=null;
      if(phase!=='trial'||closed)return;
      if(now()>=deadline){fallback('confirmation-timeout');return;}
      announce('awaiting-confirmation');
      timer=schedule(pulse,Math.min(1000,Math.max(1,deadline-now())));
    }
    async function requestWebGL(){
      if(closed||phase!=='canvas')return false;
      recoveryPending=false;recoveryPaused=false;recoveryAttempts=0;
      remove(storage,RECOVERY_HOLD_KEY);
      const own=++serial;
      phase='preparing';mode='canvas2d';
      // Written BEFORE trying any GPU work. A reload or crash before
      // confirmation forces Canvas on the next startup.
      write(storage,PENDING_KEY,'pending');
      announce('preparing-webgl');
      let stage='preparation';
      try{
        const ready=await prepareWebGL();
        if(closed||own!==serial||phase!=='preparing')return false;
        if(ready!==true){fallback('webgl-preparation-failed',getFailureDetails());return false;}
        // Preparation MUST occur on an invisible separate GPU canvas. Only
        // this synchronous hook may reveal it after resources are ready.
        stage='reveal';
        showWebGL();
        phase='trial';mode='webgl2';deadline=now()+DURATION_MS;
        announce('awaiting-confirmation');
        timer=schedule(pulse,1000);
        return true;
      }catch(error){
        if(!closed&&own===serial)fallback('webgl-error',{
          type:'controller-error',stage,message:String(error?.message||error)
        });
        return false;
      }
    }

    // Only a PREVIOUSLY confirmed choice can resume without a new countdown.
    // Keep Canvas live until its first completed GPU scene and visible controls.
    async function resumeConfirmedWebGL(fromRecovery=false){
      if(closed||phase!=='canvas'||hidden||recoveryPaused||
         holdReason(storage))return false;
      if(!armConfirmedBoot(storage)){
        if(read(storage,PREFERENCE_KEY)==='webgl2'){
          restoringConfirmed=true;
          fallback('webgl-persistence-unavailable',{
            type:'storage-unavailable',stage:'arm-confirmed-boot',
            message:'Could not store the graphics crash-recovery marker'
          });
        }
        return false;
      }
      const own=++serial;
      restoringConfirmed=true;recoveringLive=fromRecovery;
      phase='preparing';mode=defaultMode;
      announce('restoring-confirmed-webgl');
      let stage='preparation';
      try{
        if(await prepareWebGL()!==true){
          if(own===serial&&!closed)
            fallback('confirmed-webgl-preparation-failed',getFailureDetails());
          return false;
        }
        if(closed||own!==serial||phase!=='preparing')return false;
        // Async GPU initialization must not suddenly return the game to
        // WebGL while the player has begun moving or combat has approached.
        if(fromRecovery){
          let safe=false;
          try{safe=canRecover('reveal')===true;}catch(_){}
          if(!safe){
            recoveryAttempts=Math.max(0,recoveryAttempts-1);
            fallback('confirmed-recovery-deferred');
            return false;
          }
        }
        stage='reveal';
        showWebGL();
        // Setting mode before committing allows the usual fallback on failure.
        mode='webgl2';
        if(!finishConfirmedBoot(storage)){
          fallback('confirmed-webgl-boot-not-acknowledged');
          return false;
        }
        phase='confirmed';
        recoveringLive=false;restoringConfirmed=false;recoveryPending=false;recoveryPaused=false;
        // Keep the recovery count across brief successful restores: otherwise
        // a flaky GPU can oscillate between Canvas and WebGL indefinitely.
        remove(storage,RECOVERY_HOLD_KEY);
        announce('confirmed-webgl-restored');
        return true;
      }catch(error){
        if(!closed&&own===serial)fallback('confirmed-webgl-error',{
          type:'controller-error',stage,message:String(error?.message||error)
        });
        return false;
      }
    }
    function confirm(){
      if(closed||phase!=='trial')return false;
      if(now()>=deadline){fallback('confirmation-timeout');return false;}
      clearTimer();
      // Commit preference only on deliberate Keep WebGL2 confirmation.
      // Write preference BEFORE removing crash marker; failure between
      // these steps causes next startup to choose Canvas safely.
      const committed=write(storage,PREFERENCE_KEY,'webgl2');
      if(committed&&!remove(storage,PENDING_KEY)){
        fallback('webgl-persistence-unavailable');
        return false;
      }
      phase='confirmed';mode='webgl2';deadline=0;announce(
        committed?'user-confirmed':'confirmed-this-session-only');
      return true;
    }
    function check(){
      if(phase==='trial'&&now()>=deadline)
        fallback('confirmation-timeout');
      return snapshot();
    }
    // A title change or suspension supersedes the attempt. Invalidate its
    // completion before any later entry can start. This isn't a GPU fault.
    function interruptPreparation(){
      if(phase!=='preparing')return false;
      if(recoveringLive)recoveryAttempts=Math.max(0,recoveryAttempts-1);
      return fallback(restoringConfirmed?'confirmed-recovery-interrupted':'trial-interrupted');
    }
    function visibilityChanged(nextHidden){
      hidden=!!nextHidden;
      if(hidden && phase==='trial')fallback('trial-interrupted');
      else if(hidden && phase==='preparing')interruptPreparation();
      else check();
    }
    // Called from the live game's frame loop, not from a setInterval. No
    // timer can bring WebGL back while the app is hidden or the player is in
    // combat. A failed recovery receives at most one additional backoff.
    async function maybeRecover(){
      if(closed||hidden||!recoveryPending||recoveryPaused||phase!=='canvas'||
         now()<recoveryDue)return false;
      let safe=false;
      try{safe=canRecover()===true;}catch(_){return false;}
      if(!safe)return false;
      recoveryPending=false;
      recoveryAttempts++;
      announce('webgl-recovery-attempt');
      return resumeConfirmedWebGL(true);
    }
    function webglFailed(details=null){
      if(closed)return false;
      if(mode==='webgl2'||phase==='preparing')
        return fallback('webgl-context-or-render-failure',details||getFailureDetails());
      // ANGLE can throw during a draw before the browser dispatches its
      // asynchronous webglcontextlost event. Canvas is already safe by then;
      // refine the diagnosis, but never reveal WebGL or run fallback twice.
      if(phase==='canvas'&&mode==='canvas2d'&&
         lastFallbackReason==='webgl-context-or-render-failure'&&
         lastFailure?.type==='render-exception'&&details?.type==='context-loss'){
        const oldResources=lastFailure.resources;
        const freshResources=details.resources;
        recordFailure('webgl-context-or-render-failure',{
          ...details,
          resources:freshResources?.loadedTextures>0||freshResources?.proceduralTextures>0
            ? freshResources : oldResources
        });
      }
      return false;
    }
    function dispose(){
      if(closed)return;
      if(phase==='trial'||phase==='preparing')fallback('unconfirmed-session-ended');
      clearTimer();closed=true;++serial;
    }
    announce('canvas-default');
    return Object.freeze({
      requestWebGL,resumeConfirmedWebGL,maybeRecover,interruptPreparation,confirm,
      revert:()=>fallback('user-chose-canvas'),
      check,visibilityChanged,webglFailed,dispose,status:()=>snapshot()
    });
  }
  const api=Object.freeze({
    create,startupChoice,armConfirmedBoot,finishConfirmedBoot,
    PREFERENCE_KEY,PENDING_KEY,RECOVERY_HOLD_KEY,RECOVERY_EVIDENCE_KEY,PRIMARY_DEFAULT_MIGRATION_KEY,DURATION_MS
  });
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.AzerothRendererSwitchGuard=api;
})(typeof window!=='undefined'?window:globalThis);
