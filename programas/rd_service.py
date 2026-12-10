import json, os, unicodedata, re
from pathlib import Path

def norm(s):
    return re.sub(r'[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',str(s or '').lower()) if not unicodedata.combining(c))).strip()

def load_base():
    path=os.environ.get('SICAP_RD_PRIVATE_JSON')
    if path:
        return json.loads(Path(path).read_text(encoding='utf-8'))
    if not os.environ.get('GOOGLE_APPLICATION_CREDENTIALS'):
        raise RuntimeError('Administración debe configurar una credencial de lectura de Relevamiento Docente.')
    import google.auth
    from google.auth.transport.requests import AuthorizedSession
    creds,_=google.auth.default(scopes=['https://www.googleapis.com/auth/datastore'])
    with AuthorizedSession(creds) as session:
        res=session.get('https://firestore.googleapis.com/v1/projects/relevamiento-docente/databases/(default)/documents/relevamiento/base',timeout=12)
        res.raise_for_status()
        return json.loads(res.json()['fields']['payload']['stringValue'])

def catalog_map():
    return json.loads((Path(__file__).parent/'data'/'rd_subject_ids.json').read_text(encoding='utf-8'))

def team_for(db,subject,shift):
    sid=catalog_map().get(norm(subject)); teachers={t['id']:t for t in db['teachers']}; out=[]
    roles=['Prof. Titular','Prof. Asociado/a','Prof. Adjunto/a','Jefe de Trabajos Prácticos (JTP)','Ayudante de Primera','Ayudante de Segunda','Por extensión']
    for a in db['assignments']:
        if a.get('subjectId')!=sid or norm(a.get('shift')) not in (norm(shift),'ambos'):continue
        t=teachers.get(a.get('teacherId'));
        if not t:continue
        name=t.get('name',''); family=t.get('familyName',''); given=t.get('givenName','')
        if not given and not family:
            if ',' in name: family,given=[v.strip() for v in name.split(',',1)]
            else: given=name;family=name.split()[-1] if name.split() else ''
        role=a.get('role',''); ext=role=='Por extensión'; pct=a.get('extensionPercent'); position=role
        if ext and pct is not None and pct!='':position+=f' ({pct}%)'
        elif a.get('extension') is True and not ext:position+=' (por extensión)'
        out.append(dict(name=' '.join(filter(None,[given,family])) if t.get('givenName') is not None or ',' in name else name, family=family,position=position,degrees=t.get('title',''),email=t.get('email',''),dedication='Por extensión' if ext else a.get('dedication',''),condition='Por extensión' if ext else a.get('condition',''),rank=roles.index(role) if role in roles else 99,license=a.get('laborStatus')=='En licencia'))
    out.sort(key=lambda x:(x['license'],x['rank'],norm(x['family']),norm(x['name'])))
    return [{k:v for k,v in x.items() if k not in ('family','rank','license')} for x in out]
