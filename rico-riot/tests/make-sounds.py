import numpy as np, subprocess, base64, json, pathlib, tempfile
R=32000;rng=np.random.default_rng(37)
def time(d):return np.arange(round(R*d))/R
def tone(d,f0,f1,decay=7,harm=1):
 t=time(d);freq=f0+(f1-f0)*(1-np.exp(-t*8/d));phase=2*np.pi*np.cumsum(freq)/R
 return (np.sin(phase)+.17*np.sin(phase*2.003)*harm)*np.exp(-t*decay/d)
def noise(d,fc=2000,decay=7):
 t=time(d);n=rng.normal(0,1,len(t));a=np.exp(-2*np.pi*fc/R)
 from scipy.signal import lfilter
 lo=lfilter([1-a],[1,-a],n);return lo*np.exp(-t*decay/d)
def mix(d,parts):
 out=np.zeros(len(time(d))); 
 for x,at,vol in parts:
  i=round(at*R);n=min(len(x),len(out)-i)
  if n>0:out[i:i+n]+=x[:n]*vol
 return out
def metallic(d,fs):
 return sum(tone(d,f,f*.96,4+idx*.7)*(.85**idx) for idx,f in enumerate(fs))/len(fs)
def sound(d,parts):
 a=mix(d,parts); stereo=np.stack([a.copy(),a.copy()],1)
 for ms,vol in [(17,.09),(31,.11),(57,.07),(91,.05),(131,.03)]:
  off=round(ms*R/1000);stereo[off:,0]+=a[:-off]*vol;off+=round(.003*R);stereo[off:,1]+=a[:-off]*vol
 # soft limiter and small taper
 stereo=np.tanh(stereo*1.6);peak=np.max(np.abs(stereo));stereo*=min(1,.78/max(peak,1e-9));stereo[:90]*=np.linspace(0,1,90)[:,None];stereo[-250:]*=np.linspace(1,0,250)[:,None]
 return (stereo*32767).astype('<i2')
effects={
 'launch': sound(.42,[(tone(.29,125,38),0,.62),(noise(.18,950),0,.9),(metallic(.25,[420,713,1035]),.026,.25)]),
 'wall': sound(.19,[(noise(.075,3500),0,.48),(metallic(.16,[580,997,1410]),0,.38)]),
 'hit': sound(.24,[(tone(.13,210,80),0,.44),(noise(.11,4400),0,.45),(metallic(.22,[812,1211,2137]),0,.34)]),
 'break': sound(.4,[(noise(.17,6200),0,.65),(metallic(.29,[1200,1970,2850,4030]),0,.53),(tone(.21,95,39),0,.42),(noise(.10,4700),.045,.23)]),
 'blast':sound(.58,[(tone(.42,94,26),0,.87),(noise(.42,750),0,.85),(noise(.14,3100),0,.65),(tone(.25,181,65),.03,.35)]),
 'redirect':sound(.43,[(tone(.22,520,105),0,.43),(noise(.31,2700),0,.65),(tone(.31,150,42),0,.63),(metallic(.3,[438,751,1293]),.039,.27)]),
 'vault':sound(.75,[(metallic(.62,[440,660,1110,1630]),0,.7),(metallic(.45,[620,900,1430]),.074,.48),(tone(.4,130,42),0,.43),(noise(.18,3100),0,.4)]),
 'damage':sound(.55,[(tone(.48,84,25),0,.75),(noise(.3,380),0,1.0),(noise(.12,1600),0,.46)]),
 'upgrade':sound(.65,[(metallic(.55,[393,589,1012]),0,.48),(metallic(.46,[528,740,1260]),.095,.56),(tone(.3,120,51),0,.42)]),
 'jackpot':sound(.82,[(tone(.55,175,44),0,.69),(metallic(.64,[500,770,1120,1790]),.04,.6),(noise(.29,4700),0,.6),(metallic(.42,[790,1247,1970]),.18,.55)]),
 'over':sound(.72,[(tone(.65,124,26,3),0,.66),(noise(.48,500),0,.6),(metallic(.52,[330,473,829]),0,.26)]),
 'tap':sound(.18,[(noise(.11,2100),0,.45),(tone(.12,260,140),0,.2)]),
 'shield':sound(.52,[(noise(.11,5200),0,.62),(tone(.38,122,40),0,.62),(metallic(.49,[287,461,773,1225,2010]),0,.66),(metallic(.28,[580,927,1521]),.09,.35)]),
 'boss':sound(.85,[(tone(.65,64,23,3),0,.85),(noise(.58,360),0,.9),(metallic(.65,[110,173,257,419]),.045,.65),(noise(.26,1600),.17,.34)]),
 'repair':sound(.55,[(metallic(.44,[365,550,827,1211]),0,.60),(metallic(.39,[557,840,1467]),.11,.44),(noise(.14,3200),0,.33),(tone(.34,140,60),0,.24)]),
 'contract':sound(.82,[(tone(.38,135,43),0,.53),(metallic(.56,[393,591,943,1544]),.02,.58),(metallic(.46,[574,883,1272]),.15,.53),(noise(.24,4500),.08,.30)]),
 'extract':sound(1.12,[(tone(.72,109,29,3),0,.63),(metallic(.92,[229,373,603,981]),.04,.65),(metallic(.64,[366,593,960,1552]),.21,.61),(noise(.56,850),.05,.52),(metallic(.44,[701,1103,1901]),.44,.35)])
}
assets=pathlib.Path('dist/assets') if pathlib.Path('dist/assets').exists() else pathlib.Path('assets'); data={}
for name,pcm in effects.items():
 proc=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(R),'-ac','2','-i','pipe:0','-f','mp3','-b:a','64k','pipe:1'],input=pcm.tobytes(),stdout=subprocess.PIPE,check=True)
 data[name]=base64.b64encode(proc.stdout).decode()
(assets/'soundbank.js').write_text('const SOUND_BANK='+json.dumps(data,separators=(',',':'))+';\n')
print('Sound bank',len((assets/'soundbank.js').read_bytes()),'bytes,',len(data),'effects')
