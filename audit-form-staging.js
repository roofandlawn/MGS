/* Loopback-only synthetic integration; no RPC, no real user or project uploads. */
(() => {
  'use strict';
  const enabled = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
    && new URLSearchParams(location.search).get('mgsAuditFormQA') === '1';
  if (enabled) {
    window.MGS_SUPABASE_CONFIG = {enabled: false};
    const banner = document.createElement('p');
    banner.className = 'equipment-warning';
    banner.textContent = 'SYNTHETIC QA WORKSPACE — sample data only. Cloud submission disabled.';
    document.querySelector('main').prepend(banner);
  }
  const owner = '11111111-1111-4111-8111-111111111111';
  const prefix = 'mgs.synthetic-audit-form:';
  const storage = {
    get length(){return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).length;},
    key(i){return Object.keys(localStorage).filter(k=>k.startsWith(prefix))[i]?.slice(prefix.length) ?? null;},
    getItem(k){return localStorage.getItem(prefix+k);},
    setItem(k,v){localStorage.setItem(prefix+k,v);}
  };
  const q = enabled ? window.MGSAuditOutbox.makeAuditOutbox({
    storage, getUserId: async()=>null, newId:()=>crypto.randomUUID(),
    rpc: async()=>{throw new Error('Network disabled in form QA.');}
  }) : null;
  const events = p => (p?.auditLog || []).filter(e=>e.kind==='area-alarm-correction' && e.stagingEventId);
  function tag(e) {
    if (!enabled) throw new Error('QA disabled.');
    e.stagingEventId = crypto.randomUUID();
  }
  function queueProject(p) {
    if (!enabled || !p) return;
    for (const e of events(p)) {
      try {
        q.stage({ownerUserId:owner,projectId:p.id,alarmId:e.alarmId,issueKey:e.issueKey,
          note:e.note,recheckStatus:e.status,observedAt:e.at,eventId:e.stagingEventId});
        q.queue(owner,p.id,e.stagingEventId);
      } catch {
        // A durable local audit event remains. Retry with original ID.
      }
    }
  }
  function markup(p) {
    if (!enabled || !p) return '';
    let local=0,pending=0;
    for (const e of events(p)) {
      try {
        const item=q.inspect(owner,p.id,e.stagingEventId);
        if(item?.status==='awaiting-synchronization') pending++;
        else local++;
      } catch { local++; }
    }
    return '<section class="record-card" id="auditFormStagingStatus" aria-label="Synthetic audit queue">'
      + '<strong>Staging correction queue</strong>'
      + '<p>Saved locally: <strong data-qa-local>'+local+'</strong> · Awaiting sync: <strong data-qa-pending>'+pending+'</strong></p>'
      + '<p class="helper">Synthetic local queue only. No server confirmations or verification. Existing untagged notes are not queued.</p>'
      + '<button type="button" class="secondary" style="min-height:44px" data-audit-stage-retry'+(local?'':' disabled')+'>Retry local queue</button></section>';
  }
  window.MGSAuditFormStaging = Object.freeze({enabled,tag,queueProject,markup});
})();
