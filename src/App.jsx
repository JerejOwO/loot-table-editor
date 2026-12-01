import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { version } from '../package.json';
import PoolItem from './components/PoolItem';
import TooltipLabel from './components/TooltipLabel';

import './App.css';

const REQUIRED_CONDITION_FIELDS = {
  killed_by_entity: ['entityType'],
  perm: ['perm'],
  biome: ['biomeName'],
  structure: ['structureKey'],
  height: ['minHeight', 'maxHeight'],
  distance: ['minDistance', 'maxDistance'],
  time: ['minTime', 'maxTime'],
};

const normalizeLootTable = (data) => {
  const overrideVanilla = Boolean(data.overrideVanilla);
  return {
    ...data,
    overrideVanilla,
    ...(overrideVanilla
      ? {}
      : { vanillaBlacklist: Array.isArray(data.vanillaBlacklist) ? data.vanillaBlacklist : [] }),
  };
};

const LanguageSelector = ({ currentLang, onChange }) => (
  <div className="lang-switcher">
    {['es', 'en'].map((lang) => (
      <button
        key={lang}
        type="button"
        onClick={() => onChange(lang)}
        className={`lang-btn ${currentLang === lang ? 'active' : ''}`}
      >
        {lang.toUpperCase()}
      </button>
    ))}
  </div>
);

function App() {
  const { t, i18n } = useTranslation();

  const [lootTable, setLootTable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [blacklistInput, setBlacklistInput] = useState('');

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [generatedCommand, setGeneratedCommand] = useState(null);
  const [isCopied, setIsCopied] = useState(false);

  const updateTable = (nextTable) => {
    setLootTable(nextTable);
    if (validationError) setValidationError(null);
  };

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id) return;

    setLoading(true);
    fetch(`https://api.pastes.dev/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error(t('fetchError'));
        return res.json();
      })
      .then((data) => {
        setLootTable(normalizeLootTable(data));
        setError(null);
        setValidationError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        setLootTable(normalizeLootTable(JSON.parse(evt.target.result)));
        setError(null);
        setValidationError(null);
      } catch {
        setError(t('invalidJsonError'));
      }
    };
    reader.readAsText(file);
  };

  const handleCreateEmpty = () => {
    setError(null);
    setValidationError(null);
    setLootTable(normalizeLootTable({ type: 'UNDEFINED', overrideVanilla: false, pools: [] }));
  };

  const handleToggleOverrideVanilla = (checked) => {
    if (checked) {
      const { vanillaBlacklist, ...rest } = lootTable;
      updateTable({ ...rest, overrideVanilla: true });
    } else {
      updateTable({
        ...lootTable,
        overrideVanilla: false,
        vanillaBlacklist: lootTable.vanillaBlacklist || [],
      });
    }
  };

  const handleAddBlacklistItem = () => {
    const formatted = blacklistInput.trim().toUpperCase().replace(/\s+/g, '_');
    if (!formatted) return;

    const currentList = lootTable.vanillaBlacklist || [];
    if (!currentList.includes(formatted)) {
      updateTable({
        ...lootTable,
        overrideVanilla: false,
        vanillaBlacklist: [...currentList, formatted],
      });
    }
    setBlacklistInput('');
  };

  const handleRemoveBlacklistItem = (itemToRemove) => {
    updateTable({
      ...lootTable,
      vanillaBlacklist: (lootTable.vanillaBlacklist || []).filter((item) => item !== itemToRemove),
    });
  };

  const handleUpdatePool = (indexToUpdate, updatedPool) => {
    const newPools = [...(lootTable.pools || [])];
    newPools[indexToUpdate] = updatedPool;
    updateTable({ ...lootTable, pools: newPools });
  };

  const handleAddPool = () => {
    updateTable({
      ...lootTable,
      pools: [...(lootTable.pools || []), { rolls: 1 }],
    });
  };

  const handleRemovePool = (indexToRemove) => {
    updateTable({
      ...lootTable,
      pools: (lootTable.pools || []).filter((_, i) => i !== indexToRemove),
    });
  };

  const checkConditionValid = (cond, poolNum) => {
    if (!cond?.type) return t('errorConditionType', { pool: poolNum });

    const requiredFields = REQUIRED_CONDITION_FIELDS[cond.type];
    if (requiredFields) {
      const missingField = requiredFields.some((field) => {
        const val = cond[field];
        return typeof val === 'string' ? !val.trim() : val === undefined || val === null;
      });
      if (missingField) return t('errorConditionField', { type: cond.type, pool: poolNum });
    }

    if (cond.type === 'all' || cond.type === 'any') {
      if (!cond.conditionList?.length) {
        return t('errorEmptyCompositeCondition', { pool: poolNum, type: cond.type });
      }
      for (const subCond of cond.conditionList) {
        const err = checkConditionValid(subCond, poolNum);
        if (err) return err;
      }
    } else if (cond.type === 'not') {
      if (!cond.condition?.type) {
        return t('errorEmptyNotCondition', { pool: poolNum });
      }
      return checkConditionValid(cond.condition, poolNum);
    }

    return null;
  };

  const checkRewardValid = (reward, poolNum, rewardLabel) => {
    if (!reward?.type) return t('errorRewardType', { pool: poolNum, reward: rewardLabel });
    if (reward.type === 'item' && !reward.material?.trim()) return t('errorRewardMaterial', { pool: poolNum, reward: rewardLabel });
    if (reward.type === 'nexo' && !reward.id?.trim()) return t('errorRewardId', { pool: poolNum, reward: rewardLabel });
    if (reward.type === 'complex_item' && !reward.data?.trim()) return t('errorRewardData', { pool: poolNum, reward: rewardLabel });

    if (reward.type === 'multiple') {
      if (!reward.rewards?.length) {
        return t('errorEmptyMultipleReward', { pool: poolNum, reward: rewardLabel });
      }
      for (let k = 0; k < reward.rewards.length; k++) {
        const err = checkRewardValid(reward.rewards[k], poolNum, `${rewardLabel}.${k + 1}`);
        if (err) return err;
      }
    }

    return null;
  };

  const validateLootTable = () => {
    if (!lootTable.type?.trim()) return t('errorEntityType');
    if (!lootTable.pools?.length) return t('errorEmptyPools');

    for (let i = 0; i < lootTable.pools.length; i++) {
      const pool = lootTable.pools[i];
      const poolNum = i + 1;

      const condError = checkConditionValid(pool.condition, poolNum);

      if (condError) {
        return condError;
      }

      if (!pool.rewards?.length) {
        return t('errorEmptyRewards', { pool: poolNum });
      }

      for (let j = 0; j < pool.rewards.length; j++) {
        const rewardError = checkRewardValid(pool.rewards[j], poolNum, `${j + 1}`);
        if (rewardError) {
          return rewardError;
        }
      }
    }

    return null;
  };

  const handleOpenSaveModal = () => {
    const errorMsg = validateLootTable();
    if (errorMsg) {
      setValidationError(errorMsg);
    } else {
      setValidationError(null);
      setShowSaveModal(true);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(lootTable, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${lootTable.type || 'custom'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadToServer = async () => {
    setIsUploading(true);
    setGeneratedCommand(null);

    try {
      const response = await fetch('https://api.pastes.dev/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lootTable),
      });

      if (!response.ok) throw new Error('Network error');
      const data = await response.json();
      if (!data.key) throw new Error('No key in response');

      setGeneratedCommand(`/loottable import ${data.key}`);
    } catch {
      setGeneratedCommand(t('uploadError'));
    } finally {
      setIsUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="dropzone">
        <LanguageSelector currentLang={i18n.language} onChange={(l) => i18n.changeLanguage(l)} />
        <p>{t('loading')}</p>
      </div>
    );
  }

  if (!lootTable) {
    return (
      <div
        className={`dropzone ${isDragging ? 'dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <LanguageSelector currentLang={i18n.language} onChange={(l) => i18n.changeLanguage(l)} />
        <div className="dropzone-content">
          <h2 className="dropzone-title">{t('appTitle')}</h2>
          <p>
            {t('dragDropText')} <b style={{ color: 'var(--theme-strong)' }}>{t('dragDropJson')}</b>
          </p>
          <p className="dropzone-hint">{t('orServerLink')}</p>

          <button type="button" className="new-table-btn" onClick={handleCreateEmpty}>
            + {t('createEmptyTableBtn')}
          </button>

          {error && (
            <p style={{ color: 'var(--theme-error)', marginTop: '20px', fontWeight: 'bold' }}>
              {t('errorTitle')} {error}
            </p>
          )}
        </div>
      </div>
    );
  }

  const pools = lootTable.pools || [];
  const blacklist = lootTable.vanillaBlacklist || [];

  return (
    <div className="editor-wrapper">
      <LanguageSelector currentLang={i18n.language} onChange={(l) => i18n.changeLanguage(l)} />

      <header className="editor-header">
        <h2>
          <span className="brand-gradient">{t('appTitle')}</span>
          <span className="header-sep">»</span>
          <span className="header-subtitle">{t('editingTitle')} </span>
          <input
            type="text"
            className="header-entity-input"
            placeholder={t('entityPlaceholder')}
            value={lootTable.type || ''}
            onChange={(e) =>
              updateTable({
                ...lootTable,
                type: e.target.value.toUpperCase().replace(/\s+/g, '_'),
              })
            }
          />
        </h2>

        <div className="header-actions">
          <button type="button" onClick={handleOpenSaveModal} className="btn-primary">
            {t('saveBtn')}
          </button>
          <button
            type="button"
            onClick={() => {
              setLootTable(null);
              setValidationError(null);
            }}
            className="btn-danger"
          >
            {t('closeBtn')}
          </button>
        </div>
      </header>

      {validationError && (
        <div className="validation-banner" role="alert">
          <span>
            <strong>{t('validationTitle')}</strong> {validationError}
          </span>
          <button
            type="button"
            className="validation-banner-close"
            onClick={() => setValidationError(null)}
            aria-label={t('closeBtn')}
          >
            ×
          </button>
        </div>
      )}

      <section className="card">
        <div className="card-header">{t('vanillaSettingsTitle')}</div>
        <div className="card-body">
          <div className="checkbox-row">
            <input
              id="overrideVanillaCheckbox"
              type="checkbox"
              checked={Boolean(lootTable.overrideVanilla)}
              onChange={(e) => handleToggleOverrideVanilla(e.target.checked)}
            />
            <label htmlFor="overrideVanillaCheckbox" style={{ cursor: 'pointer', fontWeight: 'bold' }}>
              <TooltipLabel
                text={t('overrideVanillaLabel')}
                tooltipText={t('tooltipOverrideVanilla')}
              />
            </label>
          </div>

          {!lootTable.overrideVanilla && (
            <div className="blacklist-section">
              <div style={{ marginBottom: '10px', fontWeight: 'bold', fontSize: '14px' }}>
                <TooltipLabel
                  text={t('vanillaBlacklistLabel')}
                  tooltipText={t('tooltipVanillaBlacklist')}
                />
              </div>

              <div className="blacklist-row">
                <input
                  type="text"
                  className="text-input"
                  placeholder={t('blacklistPlaceholder')}
                  value={blacklistInput}
                  onChange={(e) => setBlacklistInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddBlacklistItem();
                    }
                  }}
                />
                <button type="button" onClick={handleAddBlacklistItem} className="btn-primary">
                  + {t('addBlacklistBtn')}
                </button>
              </div>

              {blacklist.length === 0 ? (
                <p style={{ color: 'var(--theme-muted)', fontSize: '13px', fontStyle: 'italic', margin: 0 }}>
                  {t('emptyBlacklist')}
                </p>
              ) : (
                <div className="chip-list">
                  {blacklist.map((item) => (
                    <span key={item} className="chip">
                      {item}
                      <button
                        type="button"
                        className="chip-remove"
                        onClick={() => handleRemoveBlacklistItem(item)}
                        aria-label={`${t('deleteBtn')} ${item}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <h3>{t('poolsTitle')}</h3>

      {pools.length === 0 ? (
        <p style={{ color: 'var(--theme-muted)' }}>{t('emptyPools')}</p>
      ) : (
        pools.map((poolData, index) => (
          <PoolItem
            key={index}
            index={index}
            pool={poolData}
            updatePool={(updatedPool) => handleUpdatePool(index, updatedPool)}
            removePool={() => handleRemovePool(index)}
          />
        ))
      )}

      <button type="button" onClick={handleAddPool} className="btn-primary btn-add-pool">
        + {t('addPoolBtn')}
      </button>

      <h4 style={{ marginTop: '36px' }}>{t('jsonPreview')}</h4>
      <pre className="json-preview">{JSON.stringify(lootTable, null, 2)}</pre>

      <footer className="app-footer">
        LootTableEditor v{version} — {t('madeBy')}{' '}
        <a href="https://github.com/JerejOwO" target="_blank" rel="noreferrer">
          JerejOwO
        </a>
      </footer>

      {showSaveModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3 style={{ marginTop: 0 }}>{t('saveOptions')}</h3>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="modal-btn modal-btn-secondary"
            >
              {t('downloadJson')}
            </button>

            <button
              type="button"
              onClick={handleUploadToServer}
              className="modal-btn btn-primary"
              disabled={isUploading}
            >
              {isUploading ? t('savingToServer') : t('uploadCommand')}
            </button>

            {generatedCommand && (
              <div className="command-box">
                {generatedCommand.startsWith('/loottable') ? (
                  <>
                    <p style={{ margin: '0 0 6px', fontSize: '13px', color: 'var(--theme-strong)', fontWeight: 'bold' }}>
                      {t('uploadSuccess')}
                    </p>
                    <p style={{ margin: '0 0 8px', fontSize: '12px', color: 'var(--theme-muted)' }}>
                      {t('clickToCopy')}
                    </p>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        readOnly
                        value={generatedCommand}
                        className={`command-input ${isCopied ? 'copied' : ''}`}
                        onClick={(e) => {
                          e.target.select();
                          navigator.clipboard.writeText(generatedCommand);
                          setIsCopied(true);
                          setTimeout(() => setIsCopied(false), 2000);
                        }}
                      />
                      {isCopied && <span className="copied-badge">✓ {t('copied')}</span>}
                    </div>
                  </>
                ) : (
                  <p style={{ color: 'var(--theme-error)', margin: 0, fontWeight: 'bold' }}>
                    {generatedCommand}
                  </p>
                )}
              </div>
            )}

            <div style={{ textAlign: 'right', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => {
                  setShowSaveModal(false);
                  setGeneratedCommand(null);
                }}
                className="modal-btn-cancel"
              >
                {t('cancelBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;