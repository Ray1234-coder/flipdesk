"""Strict personal-upgrade profile, independent of resale profit."""
RAM_PROFILE = 'personal_laptop_ram_32gb'
def schema():
    fields = {
        'ddr': {'type':'string','enum':['DDR4','other','unknown']},
        'formFactor': {'type':'string','enum':['SODIMM','other','unknown']},
        'moduleGB': {'type':['integer','null']},
        'moduleCount': {'type':['integer','null']},
        'speedMT': {'type':['integer','null']},
        'voltage': {'type':['number','null']},
        'nonECC': {'type':['boolean','null']},
        'unbuffered': {'type':['boolean','null']},
        'standardJEDEC': {'type':['boolean','null']},
        'standaloneKit': {'type':'boolean'},
        'partNumbers': {'type':'array','items':{'type':'string'}},
        'evidence': {'type':'string'},
    }
    return {'type':'object','properties':fields,'required':list(fields),'additionalProperties':False}

def matches(spec):
    return isinstance(spec,dict) and all([
        spec.get('ddr')=='DDR4', spec.get('formFactor')=='SODIMM',
        spec.get('moduleGB')==16, spec.get('moduleCount')==2,
        spec.get('speedMT') in (2933,3200), spec.get('voltage')==1.2,
        spec.get('nonECC') is True, spec.get('unbuffered') is True,
        spec.get('standardJEDEC') is True, spec.get('standaloneKit') is True,
    ])
