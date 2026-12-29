import base64, json, subprocess, numpy as np, pathlib
root=pathlib.Path('dist/assets') if pathlib.Path('dist/assets').exists() else pathlib.Path('assets')
report={}
for file in ['soundbank.js','musicbank.js']:
 text=(root/file).read_text();bank=json.loads(text.split('=',1)[1].rstrip().rstrip(';'))
 for name,value in bank.items():
  raw=base64.b64decode(value)
  pcm=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-f','f32le','-ar','32000','-ac','2','pipe:1'],input=raw,stdout=subprocess.PIPE,check=True).stdout
  a=np.frombuffer(pcm,dtype='<f4').reshape(-1,2)
  rms=float(np.sqrt(np.mean(a*a)));peak=float(np.max(abs(a)));length=len(a)/32000
  assert np.isfinite(a).all() and rms>.004 and peak<.97,(name,rms,peak)
  report[name]={'seconds':round(length,3),'rms':round(rms,4),'peak':round(peak,4),'bytes':len(raw),'stereoCorrelation':round(float(np.corrcoef(a[:,0],a[:,1])[0,1]),3)}
assert abs(report['core']['seconds']-report['drive']['seconds'])<.03
print(json.dumps(report,indent=2))
pathlib.Path('tests/audio-report.json').write_text(json.dumps(report,indent=2))
