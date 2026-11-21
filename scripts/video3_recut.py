#!/usr/bin/env python3
"""Re-cut video3_lines using word timings (scripts/video3-words.json): move any boundary where the previous clip
ends with the next line's opening words to the silent gap just before those words."""
import json,csv,re,wave,numpy as np,os,sys
R='public/voiceover/'
W=json.load(open('scripts/video3-words.json'))
L=list(csv.DictReader(open(R+'lines.csv',encoding='utf-8')))
T=list(csv.DictReader(open(R+'video3_lines/timings.csv')))
w=wave.open(R+'voiceover.wav'); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float); N=len(a)
def toks(t): return re.findall(r"[a-z']+",re.sub(r'\[[^\]]*\]','',t.lower().replace('-',' ')))
win=int(sr*0.01); nwin=N//win
rms=np.sqrt((a[:nwin*win].reshape(nwin,win)**2).mean(1))
def gap_before(t,lo=1.0,hi=0.1,thr=120,minlen=0.12):
    """middle of the last silent run that ends between t-lo..t+hi"""
    i0,i1=int(max(0,t-lo)*100),int(min(N/sr,t+hi)*100); best=None; run=None
    for i in range(i0,i1):
        if rms[i]<thr:
            run=run or i
        else:
            if run is not None and (i-run)>=minlen*100: best=(run,i)
            run=None
    if run is not None and (i1-run)>=minlen*100: best=(run,i1)
    return None if best is None else (best[0]+best[1])/2/100
n=len(T); starts=[float(r['start_s']) for r in T]; ends=[float(r['end_s']) for r in T]
off=[max(0,s-0.12) for s in starts]
bound=[(ends[i]+starts[i+1])/2 for i in range(n-1)]
for i in range(n-1):
    nt=toks(L[i+1]['text'])[:3]; ws=W[f"{i+1:02d}_{T[i]['id']}"]
    cand=None
    for j in range(len(ws)-1,-1,-1):
        if ws[j][0]==nt[0] and (len(ws)>j+1 and ws[j+1][0]==nt[1]) or (ws[j][0]==nt[1] and j>0 and ws[j-1][0]==nt[0] and False):
            cand=j;break
    if cand is None:
        # looser: first two next-line tokens appear in the last 8 heard words
        for j in range(max(0,len(ws)-8),len(ws)-1):
            if ws[j][0] in nt[:2] and ws[j+1][0] in nt[:3]: cand=j;break
    if cand is None and nt[0] not in {'in','a','so','the','and','it','this'}:
        for j in range(max(0,len(ws)-6),len(ws)):
            if ws[j][0]==nt[0]: cand=j;break
    if cand is not None:
        t=off[i]+ws[cand][1]; g=gap_before(t)
        print(f"boundary {i+1}/{i+2}: leak at {t:.2f}s ('{ws[cand][0]}') old cut {bound[i]:.2f} -> {g}")
        if g: bound[i]=g
cuts=[0.0]+bound+[N/sr]
os.makedirs('/tmp/new',exist_ok=True)
rows=[]
for i in range(n):
    s,e=cuts[i],cuts[i+1]
    ps,pe=max(0,s-0.12),min(N/sr,e+0.12)
    seg=a[int(ps*sr):int(pe*sr)].astype(np.int16)
    fn=f"{i+1:02d}_{T[i]['id']}.wav"
    with wave.open('/tmp/new/'+fn,'wb') as o: o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(seg.tobytes())
    rows.append(dict(id=T[i]['id'],file=fn,start_s=round(s,2),end_s=round(e,2),duration_s=round(e-s,2)))
with open('/tmp/new/timings.csv','w',newline='') as f:
    wr=csv.DictWriter(f,fieldnames=['id','file','start_s','end_s','duration_s']);wr.writeheader();wr.writerows(rows)
