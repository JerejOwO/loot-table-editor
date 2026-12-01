import { useTranslation } from 'react-i18next'
import TooltipLabel from './TooltipLabel';

const ConditionEditor = ({ condition = {}, updateCondition }) => {
  const { t } = useTranslation();

  const handleTypeChange = (e) => {
    const newType = e.target.value;
    
    switch (newType) {
      case 'chance':
        updateCondition({ type: newType, chance: 0.5 });
        break;
      case 'weather':
        updateCondition({ type: newType, weather: 'clear' });
        break;
      case 'moon':
        updateCondition({ type: newType, day: 0 });
        break;
      case 'all':
      case 'any':
        updateCondition({ type: newType, conditionList: [] });
        break;
      case 'not':
        updateCondition({ type: newType, condition: {} });
        break;
      case 'killed_by_player':
      case 'killed_by_entity':
      case 'perm':
      case 'is_adult':
      case 'height':
      case 'distance':
      case 'biome':
      case 'structure':
      case 'time':
      case 'fire':
      case 'none':
      default:
        updateCondition({ type: newType });
        break;
    }
  };

  const handleChangeField = (field, value) => {
    updateCondition({ ...condition, [field]: value });
  };

  const handleNumberField = (field, rawValue, isFloat = false) => {
    if (rawValue === '') {
      const updated = { ...condition };
      delete updated[field];
      updateCondition(updated);
      return;
    }
    const parsed = isFloat ? parseFloat(rawValue) : parseInt(rawValue, 10);
    if (!isNaN(parsed)) {
      handleChangeField(field, parsed);
    }
  };

  const addSubCondition = () => {
    const currentList = condition.conditionList || [];
    updateCondition({ ...condition, conditionList: [...currentList, {}] });
  };

  const updateSubConditionList = (index, updatedSubCond) => {
    const newList = [...(condition.conditionList || [])];
    newList[index] = updatedSubCond;
    updateCondition({ ...condition, conditionList: newList });
  };

  const removeSubCondition = (index) => {
    const newList = (condition.conditionList || []).filter((_, i) => i !== index);
    updateCondition({ ...condition, conditionList: newList });
  };

  const updateNotCondition = (updatedSubCond) => {
    updateCondition({ ...condition, condition: updatedSubCond });
  };

  const noParamTypes = ['none', 'killed_by_player', 'is_adult', 'fire'];

  return (
    <div style={styles.editorContainer}>
      <div style={styles.inputGroup}>
        <TooltipLabel 
          text={t('conditionType')} 
          tooltipText={t('tooltipConditionType')} 
          style={{ marginRight: '10px', fontWeight: 'bold' }} 
        />
        
        <select 
          value={condition.type || ''} 
          onChange={handleTypeChange}
          style={styles.selectInput}
        >
          <option value="" disabled>{t('selectType')}</option>
          <option disabled>───{t('typeComposite')}───</option>
          <option value="all" title={t('tooltipCond_all')}>{t('typeAll')}</option>
          <option value="any" title={t('tooltipCond_any')}>{t('typeAny')}</option>
          <option value="not" title={t('tooltipCond_not')}>{t('typeNot')}</option>
          <option disabled>───{t('typeSimple')}───</option>
          <option value="chance" title={t('tooltipCond_chance')}>{t('typeChance')}</option>
          <option value="killed_by_player" title={t('tooltipCond_killed_by_player')}>{t('typeKilledByPlayer')}</option>
          <option value="killed_by_entity" title={t('tooltipCond_killed_by_entity')}>{t('typeKilledByEntity')}</option>
          <option value="perm" title={t('tooltipCond_perm')}>{t('typePerm')}</option>
          <option value="is_adult" title={t('tooltipCond_is_adult')}>{t('typeIsAdult')}</option>
          <option value="height" title={t('tooltipCond_height')}>{t('typeHeight')}</option>
          <option value="distance" title={t('tooltipCond_distance')}>{t('typeDistance')}</option>
          <option value="biome" title={t('tooltipCond_biome')}>{t('typeBiome')}</option>
          <option value="structure" title={t('tooltipCond_structure')}>{t('typeStructure')}</option>
          <option value="weather" title={t('tooltipCond_weather')}>{t('typeWeather')}</option>
          <option value="time" title={t('tooltipCond_time')}>{t('typeTime')}</option>
          <option value="moon" title={t('tooltipCond_moon')}>{t('typeMoon')}</option>
          <option value="fire" title={t('tooltipCond_fire')}>{t('typeFire')}</option>
          <option disabled>──────</option>
          <option value="none" title={t('tooltipCond_none')}>{t('typeNone')}</option>
        </select>

        {condition.type && (
          <TooltipLabel
            text="?"
            tooltipText={t(`tooltipCond_${condition.type}`)}
            style={styles.infoBadge}
          />
        )}
      </div>

      <div style={styles.specificOptionsBox}>
        {condition.type === 'chance' && (
          <div style={styles.inputGroup}>
            <label style={styles.fieldLabel}>{t('chanceValue')}</label>
            <input 
              type="number" step="0.01" min="0" max="1"
              value={condition.chance !== undefined ? condition.chance : 0.5} 
              onChange={(e) => handleChangeField('chance', parseFloat(e.target.value) || 0)}
              style={styles.numberInput}
            />
          </div>
        )}

        {condition.type === 'killed_by_entity' && (
          <div style={styles.inputGroup}>
            <label style={styles.fieldLabel}>{t('fieldEntityType')}</label>
            <input 
              type="text"
              placeholder="ZOMBIE"
              value={condition.entityType || ''} 
              onChange={(e) => handleChangeField('entityType', e.target.value.toUpperCase())}
              style={styles.textInput}
            />
          </div>
        )}

        {condition.type === 'perm' && (
          <div style={styles.inputGroup}>
            <label style={styles.fieldLabel}>{t('fieldPerm')}</label>
            <input 
              type="text"
              placeholder="loot.vip"
              value={condition.perm || ''} 
              onChange={(e) => handleChangeField('perm', e.target.value)}
              style={styles.textInput}
            />
          </div>
        )}

        {condition.type === 'height' && (
          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.fieldLabel}>{t('fieldMinHeight')}</label>
              <input 
                type="number" step="any"
                value={condition.minHeight ?? ''} 
                onChange={(e) => handleNumberField('minHeight', e.target.value, true)}
                style={styles.numberInput}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.fieldLabel}>{t('fieldMaxHeight')}</label>
              <input 
                type="number" step="any"
                value={condition.maxHeight ?? ''} 
                onChange={(e) => handleNumberField('maxHeight', e.target.value, true)}
                style={styles.numberInput}
              />
            </div>
          </div>
        )}

        {condition.type === 'distance' && (
          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.fieldLabel}>{t('fieldMinDistance')}</label>
              <input 
                type="number" step="any" min="0"
                value={condition.minDistance ?? ''} 
                onChange={(e) => handleNumberField('minDistance', e.target.value, true)}
                style={styles.numberInput}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.fieldLabel}>{t('fieldMaxDistance')}</label>
              <input 
                type="number" step="any" min="0"
                value={condition.maxDistance ?? ''} 
                onChange={(e) => handleNumberField('maxDistance', e.target.value, true)}
                style={styles.numberInput}
              />
            </div>
          </div>
        )}

        {condition.type === 'biome' && (
          <div style={styles.inputGroup}>
            <label style={styles.fieldLabel}>{t('fieldBiome')}</label>
            <input 
              type="text"
              placeholder="PLAINS"
              value={condition.biomeName || ''} 
              onChange={(e) => handleChangeField('biomeName', e.target.value)}
              style={styles.textInput}
            />
          </div>
        )}

        {condition.type === 'structure' && (
          <div style={styles.inputGroup}>
            <label style={styles.fieldLabel}>{t('fieldStructure')}</label>
            <input 
              type="text"
              placeholder="FORTRESS"
              value={condition.structureKey || ''} 
              onChange={(e) => handleChangeField('structureKey', e.target.value)}
              style={styles.textInput}
            />
          </div>
        )}

        {condition.type === 'weather' && (
          <div style={styles.inputGroup}>
            <label style={styles.fieldLabel}>{t('fieldWeather')}</label>
            <select 
              value={condition.weather || 'clear'} 
              onChange={(e) => handleChangeField('weather', e.target.value)}
              style={styles.selectInput}
            >
              <option value="clear">{t('weatherClear')}</option>
              <option value="rain">{t('weatherRain')}</option>
              <option value="storm">{t('weatherStorm')}</option>
            </select>
          </div>
        )}

        {condition.type === 'time' && (
          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.fieldLabel}>{t('fieldMinTime')}</label>
              <input 
                type="number" step="1" min="0"
                value={condition.minTime ?? ''} 
                onChange={(e) => handleNumberField('minTime', e.target.value, false)}
                style={styles.numberInput}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.fieldLabel}>{t('fieldMaxTime')}</label>
              <input 
                type="number" step="1" min="0"
                value={condition.maxTime ?? ''} 
                onChange={(e) => handleNumberField('maxTime', e.target.value, false)}
                style={styles.numberInput}
              />
            </div>
          </div>
        )}

        {condition.type === 'moon' && (
          <div style={styles.inputGroup}>
            <label style={styles.fieldLabel}>{t('fieldMoon')}</label>
            <select 
              value={condition.day ?? 0} 
              onChange={(e) => handleChangeField('day', parseInt(e.target.value, 10))}
              style={styles.selectInput}
            >
              <option value={0}>{t('moonPhase0')}</option>
              <option value={1}>{t('moonPhase1')}</option>
              <option value={2}>{t('moonPhase2')}</option>
              <option value={3}>{t('moonPhase3')}</option>
              <option value={4}>{t('moonPhase4')}</option>
              <option value={5}>{t('moonPhase5')}</option>
              <option value={6}>{t('moonPhase6')}</option>
              <option value={7}>{t('moonPhase7')}</option>
            </select>
          </div>
        )}
        
        {(condition.type === 'all' || condition.type === 'any') && (
          <div style={styles.compositeBox}>
            <p style={styles.compositeTitle}>
              {condition.type === 'all' ? t('descAll') : t('descAny')}
            </p>
            
            {(condition.conditionList || []).map((subCond, index) => (
              <div key={index} style={styles.subConditionWrapper}>
                <div style={styles.subConditionHeader}>
                  <strong style={{ color: '#555' }}>{t('subCondition')} #{index + 1}</strong>
                  <button onClick={() => removeSubCondition(index)} style={styles.deleteSubBtn}>
                    {t('deleteBtn')}
                  </button>
                </div>
                
                <ConditionEditor 
                  condition={subCond} 
                  updateCondition={(updated) => updateSubConditionList(index, updated)} 
                />
              </div>
            ))}
            
            <button onClick={addSubCondition} style={styles.addSubBtn}>
              + {t('addConditionBtn')}
            </button>
          </div>
        )}

        {condition.type === 'not' && (
          <div style={styles.compositeBox}>
            <p style={styles.compositeTitle}>{t('descNot')}</p>
            <div style={styles.subConditionWrapper}>
              <ConditionEditor 
                condition={condition.condition || {}} 
                updateCondition={updateNotCondition} 
              />
            </div>
          </div>
        )}
        
        {noParamTypes.includes(condition.type) && (
          <p style={{ color: '#888', fontStyle: 'italic', margin: 0, fontSize: '13px' }}>
            {t('noOptions')}
          </p>
        )}
        
        {!condition.type && (
          <p style={{ color: '#888', fontStyle: 'italic', margin: 0 }}>
            {t('selectTypePrompt')}
          </p>
        )}
      </div>
    </div>
  );
};

const styles = {
  editorContainer: { width: '100%' },
  row: { display: 'flex', gap: '20px', flexWrap: 'wrap' },
  inputGroup: { marginBottom: '15px', display: 'flex', alignItems: 'center' },
  fieldLabel: { marginRight: '10px', fontSize: '14px', color: '#2A1B24' },
  infoBadge: {
    marginLeft: '8px',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#E43A96',
    color: '#FFFFFF',
    fontSize: '12px',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: '20px',
    flexShrink: 0,
  },
  numberInput: { padding: '8px', borderRadius: '4px', border: '1px solid #D1B3C4', width: '110px', fontSize: '14px', color: '#2A1B24' },
  textInput: { padding: '8px', borderRadius: '4px', border: '1px solid #D1B3C4', fontSize: '14px', flex: 1, color: '#2A1B24' },
  selectInput: { padding: '8px', borderRadius: '4px', border: '1px solid #D1B3C4', fontSize: '14px', backgroundColor: '#FFFFFF', color: '#2A1B24' },
  specificOptionsBox: { padding: '15px', backgroundColor: '#FFEBF0', borderLeft: '4px solid #E43A96', borderRadius: '0 6px 6px 0', marginTop: '10px' },
  
  compositeBox: { marginTop: '5px' },
  compositeTitle: { fontWeight: 'bold', color: '#2A1B24', fontSize: '13px', marginBottom: '10px' },
  subConditionWrapper: { 
    border: '1px solid #D1B3C4', 
    borderLeft: '4px solid #F4A6C8',
    borderRadius: '6px', 
    padding: '15px', 
    marginBottom: '15px', 
    backgroundColor: '#FFFFFF' 
  },
  subConditionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px dashed #D1B3C4' },
  deleteSubBtn: { backgroundColor: '#D81B60', color: '#FFFFFF', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' },
  addSubBtn: { backgroundColor: '#E43A96', color: '#FFFFFF', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', width: '100%', fontSize: '13px' }
};

export default ConditionEditor;