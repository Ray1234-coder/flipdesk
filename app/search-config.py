"""Validated local editor for the existing monitor's search items."""
import json,sys,re,os
from pathlib import Path
import tomlkit
from ai_marketplace_monitor.config import Config
p=Path(os.environ.get('FLIP_CONFIG_PATH',str(Path(__file__).resolve().parents[1]/'config'/'monitor.toml')))
doc=tomlkit.parse(p.read_text(encoding='utf-8'))
if len(sys.argv)>1 and sys.argv[1]=='save':
    b=json.load(sys.stdin);name=str(b.get('name','')).strip();terms=b.get('terms',[]);budget=float(b.get('budget',0))
    if not name or not isinstance(terms,list) or not terms or not all(isinstance(t,str) and t.strip() for t in terms) or not 0<budget<=100000:raise ValueError('Enter a name, search terms, and positive maximum price.')
    key=re.sub('[^a-z0-9]+','_',name.lower()).strip('_')
    if not key:raise ValueError('Search name must contain letters or numbers.')
    item=doc['item'].get(key,tomlkit.table());item.update({'search_phrases':terms,'max_price':int(budget),'ai':'codex','rating':1,'description':str(b.get('description','')).strip() or f'{name}. Identify the exact model, assess conservative local resale value and risks. Never invent completed sales. Never contact sellers or buy anything.'})
    doc['item'][key]=item
    temp=p.with_suffix('.flipdesk.tmp');temp.write_text(tomlkit.dumps(doc),encoding='utf-8')
    try:Config([temp]);os.replace(temp,p)
    finally:
        if temp.exists():temp.unlink()
print(json.dumps([{'key':k,'name':k.replace('_',' '),'terms':list(v.get('search_phrases',[])),'description':v.get('description',''),'cities':v.get('city_name',doc['marketplace']['facebook'].get('city_name','Ann Arbor, MI')),'radius':v.get('radius',doc['marketplace']['facebook'].get('radius')),'budget':v.get('max_price',doc['marketplace']['facebook'].get('max_price'))}for k,v in doc['item'].items()]))
