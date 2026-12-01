import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import TooltipLabel from './TooltipLabel';

const RewardItem = ({ reward, index, updateReward, removeReward }) => {
  const { t } = useTranslation();
  
  const [isOpen, setIsOpen] = useState(!reward.type);

  const handleUpdateField = (field, value) => {
    updateReward({ ...reward, [field]: value });
  };

  const handleNumberChange = (field, rawValue) => {
    if (rawValue === '') {
      const updated = { ...reward };
      delete updated[field];
      updateReward(updated);
      return;
    }
    const parsed = parseInt(rawValue, 10);
    if (!isNaN(parsed)) {
      handleUpdateField(field, parsed);
    }
  };

  const handleNumberBlur = (field, fallback = 0) => {
    if (reward[field] === undefined) {
      handleUpdateField(field, fallback);
    }
  };

  const handleTypeChange = (newType) => {
    const baseReward = {
      type: newType,
      weight: 10,
      extraWeightPerLootingLevel: 0
    };

    switch (newType) {
      case 'multiple':
        updateReward({
          ...baseReward,
          rewards: []
        });
        break;

      case 'complex_item':
        updateReward({
          ...baseReward,
          data: "",
          minAmount: 1,
          maxAmount: 1,
          extraAmountPerLootingLevel: 0
        });
        break;

      case 'eco':
        updateReward({
          ...baseReward,
          minAmount: 1,
          maxAmount: 1
        });
        break;

      case 'item':
        updateReward({
          ...baseReward,
          material: "",
          minAmount: 1,
          maxAmount: 1,
          extraAmountPerLootingLevel: 0
        });
        break;

      case 'nexo':
        updateReward({
          ...baseReward,
          id: "",
          minAmount: 1,
          maxAmount: 1,
          extraAmountPerLootingLevel: 0
        });
        break;

      case 'xp':
        updateReward({
          ...baseReward,
          minXp: 1,
          maxXp: 1
        });
        break;

      default:
        updateReward(baseReward);
    }
  };

  return (
    <div style={styles.rewardCard}>
      
      <div style={{
        ...styles.rewardHeaderWrapper,
        borderBottom: isOpen ? '1px solid #ddd' : 'none',
        borderBottomLeftRadius: isOpen ? '0' : '6px',
        borderBottomRightRadius: isOpen ? '0' : '6px',
      }}>
        <div style={styles.rewardHeaderClickable} onClick={() => setIsOpen(!isOpen)}>
          {t('individualReward')} #{index + 1} 
          <span style={{ color: '#888', fontSize: '12px', marginLeft: '8px', fontWeight: 'normal' }}>
            {reward.type ? `(${reward.type})` : ''}
          </span>
          <span style={{ float: 'right', marginRight: '10px' }}>
            {isOpen ? '▼' : '▶'}
          </span>
        </div>
        <button style={styles.deleteBtn} onClick={removeReward}>
          {t('deleteBtn')}
        </button>
      </div>

      {isOpen && (
        <div style={styles.rewardBody}>
          <div style={styles.inputGroup}>
            <TooltipLabel 
              text={t('rewardType')} 
              tooltipText={t('tooltipRewardType')} 
              style={styles.label} 
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select 
                value={reward.type || ''} 
                onChange={(e) => handleTypeChange(e.target.value)}
                style={{ ...styles.selectInput, flex: 1 }}
              >
                <option value="" disabled>{t('selectType')}</option>
                <option disabled>───{t('typeComposite')}───</option>
                <option value="multiple" title={t('tooltipReward_multiple')}>{t('typeMultiple')}</option>
                <option disabled>───{t('typeSimple')}───</option>
                <option value="complex_item" title={t('tooltipReward_complex_item')}>{t('typeComplexItem')}</option>
                <option value="eco" title={t('tooltipReward_eco')}>{t('typeEco')}</option>
                <option value="item" title={t('tooltipReward_item')}>{t('typeItem')}</option>
                <option value="nexo" title={t('tooltipReward_nexo')}>{t('typeNexo')}</option>
                <option value="xp" title={t('tooltipReward_xp')}>{t('typeXp')}</option>
              </select>

              {reward.type && (
                <TooltipLabel
                  text="?"
                  tooltipText={t(`tooltipReward_${reward.type}`)}
                  style={styles.infoBadge}
                />
              )}
            </div>
          </div>

          {reward.type && (
            <div style={styles.specificOptionsBox}>
              
              <div style={styles.row}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>{t('fieldWeight')}</label>
                  <input
                    type="number"
                    min="0"
                    value={reward.weight ?? ''}
                    onChange={(e) => handleNumberChange('weight', e.target.value)}
                    onBlur={() => handleNumberBlur('weight', 0)}
                    style={styles.numberInput}
                  />
                </div>
                <div style={styles.inputGroup}>
                  <TooltipLabel 
                    text={t('fieldExtraWeight')} 
                    tooltipText={t('tooltipExtraWeight')} 
                    style={styles.label} 
                  />
                  <input
                    type="number"
                    min="0"
                    value={reward.extraWeightPerLootingLevel ?? ''}
                    onChange={(e) => handleNumberChange('extraWeightPerLootingLevel', e.target.value)}
                    onBlur={() => handleNumberBlur('extraWeightPerLootingLevel', 0)}
                    style={styles.numberInput}
                  />
                </div>
              </div>

              {['complex_item', 'eco', 'item', 'nexo'].includes(reward.type) && (
                <div style={styles.row}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>{t('fieldMinAmount')}</label>
                    <input
                      type="number"
                      min="1"
                      value={reward.minAmount ?? ''}
                      onChange={(e) => handleNumberChange('minAmount', e.target.value)}
                      onBlur={() => handleNumberBlur('minAmount', 1)}
                      style={styles.numberInput}
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>{t('fieldMaxAmount')}</label>
                    <input
                      type="number"
                      min="1"
                      value={reward.maxAmount ?? ''}
                      onChange={(e) => handleNumberChange('maxAmount', e.target.value)}
                      onBlur={() => handleNumberBlur('maxAmount', 1)}
                      style={styles.numberInput}
                    />
                  </div>
                </div>
              )}

              {['complex_item', 'item', 'nexo'].includes(reward.type) && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>{t('fieldExtraAmount')}</label>
                  <input
                    type="number"
                    min="0"
                    value={reward.extraAmountPerLootingLevel ?? ''}
                    onChange={(e) => handleNumberChange('extraAmountPerLootingLevel', e.target.value)}
                    onBlur={() => handleNumberBlur('extraAmountPerLootingLevel', 0)}
                    style={styles.numberInput}
                  />
                </div>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid #ddd', margin: '15px 0' }} />
              
              {reward.type === 'multiple' && (
                <div style={styles.compositeBox}>
                  <p style={styles.compositeTitle}>{t('descMultiple')}</p>
                  <RewardEditor
                    rewards={reward.rewards || []}
                    updateRewards={(updatedSubRewards) => handleUpdateField('rewards', updatedSubRewards)}
                  />
                </div>
              )}

              {reward.type === 'complex_item' && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>{t('fieldData')}</label>
                  <input type="text" value={reward.data || ''} onChange={(e) => handleUpdateField('data', e.target.value)} style={styles.textInput} />
                </div>
              )}

              {reward.type === 'item' && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>{t('fieldMaterial')}</label>
                  <input type="text" value={reward.material || ''} onChange={(e) => handleUpdateField('material', e.target.value.toUpperCase())} style={styles.textInput} />
                </div>
              )}

              {reward.type === 'nexo' && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>{t('fieldId')}</label>
                  <input type="text" value={reward.id || ''} onChange={(e) => handleUpdateField('id', e.target.value)} style={styles.textInput} />
                </div>
              )}

              {reward.type === 'xp' && (
                <div style={styles.row}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>{t('fieldMinXp')}</label>
                    <input
                      type="number"
                      min="0"
                      value={reward.minXp ?? ''}
                      onChange={(e) => handleNumberChange('minXp', e.target.value)}
                      onBlur={() => handleNumberBlur('minXp', 1)}
                      style={styles.numberInput}
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>{t('fieldMaxXp')}</label>
                    <input
                      type="number"
                      min="0"
                      value={reward.maxXp ?? ''}
                      onChange={(e) => handleNumberChange('maxXp', e.target.value)}
                      onBlur={() => handleNumberBlur('maxXp', 1)}
                      style={styles.numberInput}
                    />
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      )}
    </div>
  );
};

const RewardEditor = ({ rewards = [], updateRewards }) => {
  const { t } = useTranslation();

  const handleAddReward = () => {
    updateRewards([...rewards, { type: '', weight: 10, extraWeightPerLootingLevel: 0 }]);
  };

  const handleRemoveReward = (indexToRemove) => {
    updateRewards(rewards.filter((_, i) => i !== indexToRemove));
  };

  const handleUpdateReward = (index, updatedReward) => {
    const newRewards = [...rewards];
    newRewards[index] = updatedReward;
    updateRewards(newRewards);
  };

  return (
    <div>
      {rewards.map((reward, index) => (
        <RewardItem 
          key={index} 
          index={index} 
          reward={reward} 
          updateReward={(updated) => handleUpdateReward(index, updated)}
          removeReward={() => handleRemoveReward(index)}
        />
      ))}

      <button style={styles.addBtn} onClick={handleAddReward}>
        + {t('addRewardBtn')}
      </button>
    </div>
  );
};

const styles = {
  rewardCard: { border: '1px solid #D1B3C4', borderRadius: '6px', marginBottom: '15px', backgroundColor: '#FFFFFF' },
  rewardHeaderWrapper: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFEBF0', borderTopLeftRadius: '6px', borderTopRightRadius: '6px' },
  rewardHeaderClickable: { flex: 1, padding: '12px 15px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', userSelect: 'none', color: '#2A1B24' },
  deleteBtn: { backgroundColor: '#D81B60', color: '#FFFFFF', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginRight: '10px', fontWeight: 'bold' },
  rewardBody: { padding: '15px' },
  addBtn: { backgroundColor: '#E43A96', color: '#FFFFFF', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', width: '100%' },
  row: { display: 'flex', gap: '20px', flexWrap: 'wrap' },
  inputGroup: { marginBottom: '10px', display: 'flex', flexDirection: 'column', flex: 1 },
  label: { marginBottom: '5px', fontWeight: 'bold', fontSize: '13px', color: '#2A1B24' },
  infoBadge: {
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
  numberInput: { padding: '8px', borderRadius: '4px', border: '1px solid #D1B3C4', fontSize: '14px', color: '#2A1B24' },
  textInput: { padding: '8px', borderRadius: '4px', border: '1px solid #D1B3C4', fontSize: '14px', width: '100%', boxSizing: 'border-box', color: '#2A1B24' },
  selectInput: { padding: '8px', borderRadius: '4px', border: '1px solid #D1B3C4', fontSize: '14px', backgroundColor: '#FFFFFF', color: '#2A1B24' },
  specificOptionsBox: { padding: '15px', backgroundColor: '#FFEBF0', borderLeft: '4px solid #E43A96', borderRadius: '0 6px 6px 0', marginTop: '15px' },
  compositeBox: { marginTop: '5px' },
  compositeTitle: { fontWeight: 'bold', color: '#2A1B24', fontSize: '13px', marginBottom: '10px' }
};

export default RewardEditor;