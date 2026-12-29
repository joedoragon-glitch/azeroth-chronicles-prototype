import numpy as np,subprocess as s,json
from pathlib import Path
m=json.load(open('assets/audio/manifest.json'))['assets']
def rms(k,p=None):
 a=m[k];l=a['loop'];x=np.frombuffer(s.check_output(['ffmpeg','-v','error','-i',p or a['src'],'-ac','2','-ar','44100','-f','f32le','-']),'<f4').reshape(-1,2)[round(l['start']*44100):round(l['end']*44100)]
 return np.sqrt(np.mean(x[:len(x)//4410*4410].reshape(-1,4410,2)**2,axis=(1,2)))
for key,bed,g,b in [('interior-side-march-watchhouse','studio-drowned-watchhouse-727',.74,.28),('interior-supply-march','studio-mirejaw-guarded-wet-store-727',.74,.30),('place-march','study-march-day-727',.74,.36),('settlement-march','study-march-day-727',.62,.36),('settlement-march','study-march-night-727',.58,.33),('night-march','study-march-night-727',.58,.33),('place-archive','studio-archive-restoration-727',.74,.33)]:
 e=rms(bed)*b
 for path in [None,'tools/audio/marches-study/'+key+'.mp3']:
  if path and not Path(path).exists():continue
  a=rms(key,path)*g*.35
  def win(x):return np.convolve(np.resize(x,1440)**2,np.ones(10)/10,'valid')
  print(key,bed,'B' if path else 'A',round(10*np.log10(np.mean(a*a)/np.mean(e*e)),2),round(np.mean(win(a)<win(e))*100,2))
