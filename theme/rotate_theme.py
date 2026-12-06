#!/usr/bin/env python3
"""每週換底色：python3 rotate_theme.py [週次1-5]（不給就由 2026-12-06 起算週數對 5 取餘）。
把各網站「外殼」檔（css/html/extras）中目前色票的色碼換成目標週色票；3D 場景程式碼不動。"""
import re, sys, os, datetime, json
R=['bg','a1','a2','a3','ink','muted','line','soft1','soft2','t1','t2']
P={
1:('淺草綠','B5D99C 8FC878 2F7D3A 1B5E2E 1F3A1B 2F4D2A 8DB874 DDEFCB EEF7E3 3F7F5A 2B4A2E'),
2:('天空藍','A7D3F2 7DB8E8 1F6FA8 175A8A 17304A 27496B 86B6DA D6EAF8 EAF4FC 2F6F9F 1E3F5E'),
3:('奶油黃','F7E3A1 E8C65A 8A6A00 6B5000 3D2E00 5A4700 E0C877 FBF1CF FDF8E6 7A5C10 4A3A08'),
4:('珊瑚橘','F6A57A EC8B5F B3441A 8F3512 4A1D0A 5E2A12 DE8A5F FBD3BB FDE8DA A5502D 5E2A12'),
5:('薄荷綠','A8E6CF 6FCFAA 1E7A5A 15614A 12362B 24503F 7FC9AB D3F3E5 E8F9F1 2F7F68 1F4A3C'),
}
P={k:(n,dict(zip(R,v.split()))) for k,(n,v) in P.items()}
# 舊粉紅色票（2026-12-04 起禁用）→ 第 1 週
LEGACY=dict(bg='FFF6F8',a1='F894BB',a2='ED6578',a3='EA3C3C',ink='5B2333',muted='B86A82',line='FFD1DF',soft1='FFE4EE',soft2='FFE8D6',t1='C45C6A',t2='6D3344')
EXTRA={'FFE3EC':'bg','DFE6EA':'bg','FFF0E6':'soft2'}  # 其他舊底色
REPOS={'/workspace/studio_repo':None,'/workspace/tai_repo':None,'/workspace/office_repo':None,'/workspace/greek_repo':None,'/workspace/europe-footsteps-3d':None}
def files(root):
    for x in ('main.js','kirby.js'):
        if os.path.exists(root+'/'+x) and not root.endswith('tai_repo') and not root.endswith('studio_repo') and (x!='kirby.js' or 'office' in root) and not ('footsteps' in root and False): yield root+'/'+x
    for dp,dn,fn in os.walk(root):
        dn[:]=[d for d in dn if d not in('.git','old','three','node_modules','thumbs','img','mm','motion','daily9','video')]
        rel=os.path.relpath(dp,root)
        for f in fn:
            p=os.path.join(dp,f)
            if f.startswith('n2026') or f.endswith(('.json','.md')) : continue
            studio=root.endswith('studio_repo')
            if f.endswith('.css') or (f=='index.html') or (f.endswith('.js') and ('extras' in rel.split(os.sep) or (studio and f!='app.js'))): yield p
def week(): return ((datetime.date.today()-datetime.date(2026,12,6)).days//7)%5+1
def main():
    w=int(sys.argv[1]) if len(sys.argv)>1 else week()
    cur=None
    for r in REPOS:
        if os.path.exists(r+'/theme_state.txt'): cur=int(open(r+'/theme_state.txt').read()); break
    src=dict(LEGACY) if cur is None else P[cur][1]
    dst=P[w][1]
    m={src[k].upper():dst[k] for k in R}
    if cur is None: m.update({k:dst[v] for k,v in EXTRA.items()})
    rgb=lambda h:'%d, ?%d, ?%d'%tuple(int(h[i:i+2],16) for i in(0,2,4))
    n=0
    for r in REPOS:
        if not os.path.isdir(r): continue
        for p in files(r):
            s=open(p,encoding='utf8').read(); o=s
            s=re.sub(r'#([0-9A-Fa-f]{6})([0-9A-Fa-f]{2})?(?![0-9A-Fa-f])',lambda x:'#'+m[x.group(1).upper()]+(x.group(2) or '') if x.group(1).upper() in m else x.group(0),s)
            if 'a2' in src:
                s=re.sub(r'rgba\(\s*'+rgb(src['a2'])+r'\s*,','rgba(%d, %d, %d,'%tuple(int(dst['a2'][i:i+2],16) for i in(0,2,4)),s)
            s=re.sub(r'0x([0-9A-Fa-f]{6})(?![0-9A-Fa-f])',lambda x:'0x'+m[x.group(1).upper()] if x.group(1).upper() in m else x.group(0),s)
            hx=lambda h:'%d, %d, %d'%tuple(int(h[i:i+2],16) for i in(0,2,4))
            s=re.sub(r'rgba\(\s*'+rgb(src['bg'])+r'\s*,',lambda x:'rgba('+hx(dst['bg'])+',',s)
            if s!=o: open(p,'w',encoding='utf8').write(s); n+=1
        open(r+'/theme_state.txt','w').write(str(w))
    print('week',w,P[w][0],'files changed',n)
main()
