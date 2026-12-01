import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ConditionEditor from './ConditionEditor'
import RewardEditor from './RewardEditor'

const PoolItem = ({ pool, index, updatePool, removePool }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(!pool.rewards?.length && !pool.condition);
  const [showCondition, setShowCondition] = useState(false);
  const [showRewards, setShowRewards] = useState(false);

  const handleRollsChange = (e) => {
    const rawValue = e.target.value;
    if (rawValue === '') {
      const updated = { ...pool };
      delete updated.rolls;
      updatePool(updated);
      return;
    }
    const parsed = parseInt(rawValue, 10);
    if (!isNaN(parsed)) {
      updatePool({ ...pool, rolls: parsed });
    }
  };

  const handleRollsBlur = () => {
    if (pool.rolls === undefined) {
      updatePool({ ...pool, rolls: 1 });
    }
  };

  return (
    <div style={styles.poolCard}>
      <div style={{
        ...styles.poolHeaderWrapper,
        borderBottom: isOpen ? '1px solid #D1B3C4' : 'none',
        borderBottomLeftRadius: isOpen ? '0' : '8px',
        borderBottomRightRadius: isOpen ? '0' : '8px',
      }}>
        <div style={styles.poolHeaderClickable} onClick={() => setIsOpen(!isOpen)}>
          {t('poolBtn')} {index + 1} <span style={{ color: '#E43A96', marginLeft: '4px' }}>{isOpen ? '▼' : '▶'}</span>
        </div>
        <button style={styles.deleteBtn} onClick={removePool}>
          {t('deleteBtn')}
        </button>
      </div>

      {isOpen && (
        <div style={styles.poolBody}>
          <div style={styles.inputGroup}>
            <label style={{ marginRight: '10px', fontWeight: 'bold', color: '#2A1B24' }}>{t('rolls')}</label>
            <input 
              type="number" 
              min="1"
              value={pool.rolls ?? ''} 
              onChange={handleRollsChange}
              onBlur={handleRollsBlur}
              style={styles.numberInput}
            />
          </div>

          <div style={styles.buttonGroup}>
            <button 
              style={{
                ...styles.subBtn, 
                backgroundColor: showCondition ? '#E43A96' : '#F4A6C8',
                color: showCondition ? '#FFFFFF' : '#2A1B24'
              }} 
              onClick={() => { setShowCondition(!showCondition); setShowRewards(false); }}
            >
              {t('conditionBtn')}
            </button>
            <button 
              style={{
                ...styles.subBtn, 
                backgroundColor: showRewards ? '#E43A96' : '#F4A6C8',
                color: showRewards ? '#FFFFFF' : '#2A1B24'
              }} 
              onClick={() => { setShowRewards(!showRewards); setShowCondition(false); }}
            >
              {t('rewardBtn')}
            </button>
          </div>

          {showCondition && (
            <div style={styles.subMenu}>
              <h4>{t('conditionBtn')}</h4>
              <ConditionEditor 
                condition={pool.condition} 
                updateCondition={(newCond) => updatePool({ ...pool, condition: newCond })}
              />
            </div>
          )}

          {showRewards && (
            <div style={styles.subMenu}>
              <h4>{t('rewardBtn')}</h4>
              <RewardEditor 
                rewards={pool.rewards || []} 
                updateRewards={(newRewards) => updatePool({ ...pool, rewards: newRewards })} 
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  poolCard: { border: '1px solid #D1B3C4', borderRadius: '8px', marginBottom: '12px', backgroundColor: '#FFFFFF' },
  poolHeaderWrapper: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFEBF0', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' },
  poolHeaderClickable: { flex: 1, padding: '15px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', userSelect: 'none', color: '#2A1B24' },
  deleteBtn: { backgroundColor: '#D81B60', color: '#FFFFFF', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginRight: '15px', fontWeight: 'bold' },
  poolBody: { padding: '15px' },
  inputGroup: { marginBottom: '15px', display: 'flex', alignItems: 'center' },
  numberInput: { padding: '8px', borderRadius: '4px', border: '1px solid #D1B3C4', width: '90px', fontSize: '14px', color: '#2A1B24' },
  buttonGroup: { display: 'flex', gap: '10px', marginBottom: '15px' },
  subBtn: { border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.15s' },
  subMenu: { backgroundColor: '#FFF9FB', border: '1px solid #D1B3C4', padding: '15px', borderRadius: '8px' },
};

export default PoolItem;