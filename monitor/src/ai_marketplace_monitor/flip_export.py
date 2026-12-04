"""Publish already-reviewed data to the flipping dashboard; no extra AI or browsing."""
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from .utils import amm_home

def export_review(listing, answer, search_config=None):
    folder = amm_home / 'flip-inbox'
    folder.mkdir(parents=True, exist_ok=True)
    amount = re.search(r'\d[\d,]*(?:\.\d+)?', str(listing.price))
    if amount is None:
        return
    record = {'id':str(listing.id),'title':listing.title,'price':float(amount[0].replace(',','')),
      'url':listing.post_url,'location':listing.location,'description':listing.description,
      'condition':listing.condition,'model':answer.get('model',''),'resaleEstimate':answer.get('resaleEstimate'),
      'seller':listing.seller,'sellerId':listing.seller_id,'postedAt':listing.post_date,
      'driveMinutes':None,'localPickup':listing.delivery=='local_pick_up','workingConfirmed':False,
      'comps':[],'aiReview':{**answer,'provider':'Existing signed-in Codex monitor','reviewedAt':datetime.now(timezone.utc).isoformat()},
      'source':'Existing Marketplace monitor; prices estimated, not sold-price verified'}
    record['searchKey'] = listing.name
    if search_config is not None:
        record['searchAreas'] = search_config.city_name or []
        record['searchRadii'] = search_config.radius or []
    if answer.get('purpose') == 'personal_ram':
        record['purpose'] = 'personal_ram'
        record['ramSpecs'] = answer.get('ramSpecs', {})
    # Download no external assets. Keep the source photo link for display only.
    if isinstance(listing.image,str) and listing.image.startswith('https://'):
        record['photoUrl']=listing.image
    target=folder / (re.sub(r'[^a-zA-Z0-9_-]','_',str(listing.id))+'.json')
    temp=target.with_suffix('.tmp')
    temp.write_text(json.dumps(record,ensure_ascii=False),encoding='utf-8')
    os.replace(temp,target)
