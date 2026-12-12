"""Uso: python scripts/bairros.py anual.pdf am.zip (Python 3.11+, PyMuPDF 1.27)."""
import collections, fitz, json, hashlib, sys, struct, zipfile
from pathlib import Path
pdf, archive = map(Path, sys.argv[1:])
def check(path, digest):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest.lower():
        raise ValueError("Arquivo diferente da edição revisada: " + str(path))
check(pdf, '73A10D8A6C9852913F0FDACB5C045354C15B5C3436DA05A98C7D7700A3ACE095')
check(archive, '21A16A013F675BDB39CE07DB51FE9C77D9718C2AF04CB0978AF7E7C3876049BC')
d=fitz.open(pdf)
p=d[59]
colors=[(.22,.66,0),(.478,.796,0),(.808,.932,0),(1,.8,0),(1,.4,0),(1,0,0)]
def classify(col):
 if not col:return -1
 for i,c in enumerate(colors):
  if all(abs(a-b)<.005 for a,b in zip(c,col)):return i
 return -1
features=[]
for f in p.get_drawings():
 r=f['rect'];k=classify(f['fill'])
 if k<0 or r.y0<455 or r.x1>408 or r.width<3:continue
 edges=[(u[1],u[-1]) for u in f['items'] if u[0]=='l']
 if len(edges)<4:continue
 features.append((k,edges,r))
def contains(pt,edges):
 x,y=pt
 return sum((a.y>y)!=(b.y>y) and x < (b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x for a,b in edges)%2
classes={}
for x,y,X,Y,t,*_ in p.get_text('words'):
 if not (450<y<765 and x<406 and t[0].isalpha() and len(t)==3 and t.upper()==t):continue
 pt=fitz.Point((x+X)/2,(y+Y)/2)
 match=[k for k,e,r in features if r.contains(pt) and contains(pt,e)]
 if len(match)==1:classes[t]=match[0]
 else: print('ambiguous',t,match)
print(len(features),len(classes),collections.Counter(classes.values()))

keys='CEN NSA PVA P14 CAC SRA GLO SAN VPR CPN SJO SAG NES LDV PLA ALV RED PAZ RAI SFR PET JAP COR EDU SLU MLI BET COM SLA CRE VBU DI1 MAU CAA PUR DP1 FLO PQD ALX ADR NSG SGE CHA CSA NIS CTN SET MOL CIN PNE TAR ARM ZUM SJS TNE JTE DI2 NAL CDD NCI TAC GME LAZ'.split()

if len(features)!=63 or set(keys)!=set(classes): raise ValueError('Rever classificação')
# Leitura dos polígonos simples e respectivos atributos desta edição da malha do IBGE.
with zipfile.ZipFile(archive) as z:
    dbf, shp = [z.read('AM_bairros_CD2022.'+ext) for ext in ('dbf','shp')]
count,start,size=struct.unpack_from('<IHH',dbf,4)
fields=[(dbf[i:i+11].split(b'\0')[0].decode(),dbf[i+16]) for i in range(32,start-1,32)]
offset=100
result=[]
for idx in range(count):
    pos=start+size*idx+1
    row={}
    for field,length in fields:
        row[field]=dbf[pos:pos+length].decode('utf8').strip()
        pos+=length
    _,words=struct.unpack_from('>II',shp,offset)
    header=offset+8
    offset=header+words*2
    if row['CD_MUN']!='1302603':continue
    code=row['CD_BAIRRO']
    key=keys[int(code[-3:])-1]
    shape,parts,n=struct.unpack_from('<i32xii',shp,header)
    if shape!=5 or parts!=1:raise ValueError(code)
    ring=[[round(x,7),round(y,7)] for x,y in struct.iter_unpack('<dd',shp[header+48:offset])]
    if len(ring)!=n or ring[0]!=ring[-1]:raise ValueError(code)
    result.append(dict(id=code,nome=row['NM_BAIRRO'],sigla=key,faixa=classes[key],geom=dict(type='Polygon',coordinates=[ring[::-1]])))
if len(result)!=63 or len(set(r['sigla'] for r in result))!=63:raise ValueError('Cobertura incompleta')
Path('data/bairros.json').write_text(json.dumps(sorted(result,key=lambda r:r['id']),ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
