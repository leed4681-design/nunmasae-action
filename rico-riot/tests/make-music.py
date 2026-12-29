"""Original RICO RIOT soundtrack, composed and synthesized from scratch.
Two phase-aligned loops: core atmosphere + tension percussion. No external samples.
"""
import numpy as np, scipy.signal as sig, subprocess, base64, json, pathlib
R=32000; BPM=104; BEAT=60/BPM; BARS=12; D=BARS*4*BEAT; N=round(R*D)
rng=np.random.default_rng(22029)
def t(d):return np.arange(round(d*R))/R
def env(d,attack=.012,release=.18):
 x=t(d);return np.minimum(1,x/max(attack,.001))*np.minimum(1,np.maximum(0,d-x)/max(release,.001))
def lp(a,f):
 b,c=sig.butter(2,min(.98,f/(R/2)),'low');return sig.lfilter(b,c,a)
def bp(a,l,h):
 b,c=sig.butter(2,[l/(R/2),h/(R/2)],'band');return sig.lfilter(b,c,a)
def note(m):return 440*2**((m-69)/12)
def add(dst,a,start,vol=.5,pan=0):
 start=round(start*R)%N;n=len(a);indices=(np.arange(n)+start)%N;g=np.sqrt([(1-pan)/2,(1+pan)/2])
 dst[indices,:]+=a[:,None]*g[None,:]*vol
def kick(d=.35):
 x=t(d);f=38+132*np.exp(-x*52);ph=np.cumsum(f)/R*2*np.pi
 click=bp(rng.normal(0,1,len(x)),1400,6200)*np.exp(-x*115)
 return np.tanh((np.sin(ph)*np.exp(-x*12)+click*.21)*1.25)
def hat(d=.095):
 x=t(d);a=bp(rng.normal(0,1,len(x)),4800,13000);metal=sum(np.sin(2*np.pi*f*x+rng.uniform(0,6.28)) for f in [5950,7211,8709,10113])/4
 return (a*.65+metal*.15)*np.exp(-x*42)*env(d,.002,.02)
def clap(d=.22):
 x=t(d);n=bp(rng.normal(0,1,len(x)),800,6800);e=np.exp(-x*22)+.4*np.exp(-np.maximum(0,x-.015)*28)*(x>.015)+.27*np.exp(-np.maximum(0,x-.033)*23)*(x>.033)
 return n*e*.6+np.sin(2*np.pi*170*x)*np.exp(-x*38)*.15
def bass(m,d):
 x=t(d);f=note(m);p=2*np.pi*f*x
 a=np.sin(p)*.78+np.sin(p*2)*.19+np.sin(p*3.006)*.07
 a+=np.tanh(np.sin(p*1.001)*2)*.19
 a=lp(a,580);return a*env(d,.014,.10)*np.exp(-x*.85)
def pad(chord,d):
 x=t(d);a=np.zeros(len(x))
 for i,m in enumerate(chord):
  f=note(m);phase=rng.uniform(0,6.28)
  a+=np.sin(2*np.pi*f*x+phase)*.25+np.sin(2*np.pi*f*1.003*x+phase+.8)*.16+np.sin(2*np.pi*f*2.002*x)*.07
 a/=len(chord);a=lp(a,1300);return a*env(d,.42,.55)*(.79+.21*np.sin(2*np.pi*.24*x))
def accent(d=.56):
 x=t(d);a=sum(np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,k in [(577,9),(863,11),(1317,15),(1921,20)])/4
 return a+bp(rng.normal(0,1,len(x)),2200,8000)*np.exp(-x*30)*.16
base=np.zeros((N,2));drive=np.zeros((N,2))
# A non-recognizable original minor/dorian progression. Sparse descending harmonic texture.
roots=[38,38,41,38,35,35,43,41,38,38,46,41]
chords=[[50,57,60,64],[50,55,60,65],[53,60,64,67],[50,57,62,65],[47,54,59,62],[47,55,59,64],[55,62,65,69],[53,60,64,69],[50,57,62,64],[50,55,60,65],[58,65,69,72],[53,60,65,67]]
for bar in range(BARS):
 now=bar*4*BEAT
 add(base,pad(chords[bar],4*BEAT+.8),now-.18,.78,(-1)**bar*.25)
 # syncopated bass; varied last beat, no repeating melodic hook.
 for i,step in enumerate([0,3,6,9,12,14] if bar%4==3 else [0,5,8,11,14]):
  m=roots[bar]+([0,0,7,0,12,0][i]%12);add(base,bass(m,.34*BEAT if step%2 else .61*BEAT),now+step*BEAT/4,.34 if step%2 else .43,0)
 for b in [0,2,3.5]:add(base,kick(),now+b*BEAT,.50 if b!=3.5 else .28,0)
 for b in [1,3]:add(base,clap(),now+b*BEAT,.24,.08)
 for q in range(8):add(base,hat(.10 if q%2 else .06),now+q*BEAT/2,.1 if q%2 else .055,(-1)**q*.58)
 if bar%2==0:add(base,accent(),now+3.25*BEAT,.16,-.28)
 # Tension layer has displaced beat, moving hats, short industrial resonances.
 for b in [.75,1.5,2.75,3.25]:add(drive,kick(.23),now+b*BEAT,.20,0)
 for q in [1,3,5,7,9,11,13,15]:add(drive,hat(.085),now+q*BEAT/4,.13 if q%4==3 else .07,(-1)**q*.52)
 for b in [.5,2.5]:add(drive,accent(.4),now+b*BEAT,.22,(-1)**bar*.45)
def polish(x,lim=.78):
 # Circular short-reflection network: preserves exact loop seam.
 y=x.copy()
 for ms,g in [(23,.07),(41,.08),(67,.05),(101,.04),(173,.025)]:
  off=round(R*ms/1000);y[:,0]+=np.roll(x[:,1],off)*g;y[:,1]+=np.roll(x[:,0],off+17)*g
 y=np.tanh(y*1.2)*lim
 return (y*32767).astype('<i2')
data={}
for name,x in [('core',base),('drive',drive)]:
 pcm=polish(x);p=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(R),'-ac','2','-i','pipe:0','-f','mp3','-b:a','48k','pipe:1'],input=pcm.tobytes(),stdout=subprocess.PIPE,check=True)
 data[name]=base64.b64encode(p.stdout).decode()
 print(name,len(p.stdout),'bytes','RMS',round(float(np.sqrt(np.mean((pcm/32767.)**2))),3),'peak',round(float(np.max(np.abs(pcm/32767.))),3))
(pathlib.Path('dist/assets') if pathlib.Path('dist/assets').exists() else pathlib.Path('assets')).joinpath('musicbank.js').write_text('const MUSIC_BANK='+json.dumps(data,separators=(',',':'))+';\n')
print('loop duration',D)
