import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement, base, ago, categoryName } from '../../ui';
import { content } from '../../platform/content/repository';
import { getModule, itemHref } from '../../platform/modules';
import { can, members, PERMISSIONS, ROLES, session, type Permission, type RoleId } from '../../platform/iam';
import { COUNTRIES, describeGeo, DISTRICTS } from '../../platform/region';
import { adapters } from '../../platform/storage';
import { toast } from '../../platform/toast';
import type { ContentItem, WorkflowStatus } from '../../platform/types';
import { router, type Route } from '../../platform/router';
import { s } from './st';
import './upload';

const STATUS: Record<WorkflowStatus, string> = { draft: 'Draft', 'in-review': 'In review', published: 'Published', archived: 'Archived' };
type Step = { to: WorkflowStatus; label: string; needs: Permission; icon: string };
const NEXT: Record<WorkflowStatus, Step[]> = {
  draft: [{ to: 'in-review', label: 'Send for review', needs: 'content.submit', icon: 'send' }],
  'in-review': [{ to: 'published', label: 'Publish', needs: 'content.publish', icon: 'check' }, { to: 'draft', label: 'Return to draft', needs: 'content.publish', icon: 'back' }],
  published: [{ to: 'archived', label: 'Take down', needs: 'content.publish', icon: 'archive' }],
  archived: [{ to: 'published', label: 'Publish again', needs: 'content.publish', icon: 'check' }],
};

@customElement('studio-view')
export class StudioView extends MsElement {
  @property({ attribute: false }) route!: Route;
  @state() private filter: WorkflowStatus | 'all' = 'all';
  @state() private text = '';
  @state() private editing = '';
  @state() private limit = 20;

  static styles = [base, css`
    .page { gap: 32px; }
    .who { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; }
    .who select { width: auto; }
    .tiles { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
    .tiles button { text-align: left; border: 0; background: var(--surface-container); border-radius: var(--radius-lg); padding: 16px 18px; display: grid; gap: 2px; }
    .tiles button:hover { background: var(--surface-container-highest); }
    .tiles b { font: 800 34px/1.1 var(--font-display); }
    .item { display: grid; grid-template-columns: 96px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 14px 0; border-top: 1px solid var(--outline-variant); }
    .item ms-art { aspect-ratio: 16 / 9; border-radius: var(--radius-md); }
    .item h3 { font-size: 16px; }
    .item > .row { justify-content: flex-end; }
    @media (max-width: 760px) { .item { grid-template-columns: 72px 1fr; } .item > .row { grid-column: 1 / -1; justify-content: flex-start; } }
    .s-published { background: #1f5a48; color: #fff; } .s-in-review { background: #6a4a10; color: #fff; }
    .edit { grid-column: 1 / -1; display: grid; gap: 14px; }
    .form { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); }
    .scroll { overflow-x: auto; position: relative; }
    table { border-collapse: collapse; width: 100%; }
    th, td { padding: 12px 10px; border-top: 1px solid var(--outline-variant); text-align: left; }
    thead th { border: 0; font-size: 14px; color: var(--on-surface-variant); }
    td.c, th.c { text-align: center; }
    td ms-icon { color: var(--live); }
    .cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); }
    .cards .panel { display: grid; gap: 10px; align-content: start; }
    .member { display: grid; grid-template-columns: 1fr auto auto; gap: 14px; align-items: center; padding: 10px 0; border-top: 1px solid var(--outline-variant); }
    .member select { width: auto; }
    @media (max-width: 560px) { .member { grid-template-columns: 1fr auto; } .member > :first-child { grid-column: 1 / -1; } }
  `];

  protected onConnect() {
    return [session.subscribe(() => this.requestUpdate()), members.subscribe(() => this.requestUpdate())];
  }

  private who() {
    const role = ROLES[session.value.role];
    return html`<div class="who panel"><label class="row"><b>${s('Viewing as')}</b><select @change=${(e: Event) => session.set({ role: (e.target as HTMLSelectElement).value as RoleId })}>
      ${Object.entries(ROLES).map(([id, r]) => html`<option value=${id} ?selected=${id === session.value.role}>${s(r.name)}</option>`)}</select></label>
      <span class="muted">${s(role.about)}. ${s('Sign-in comes with the backend; until then anyone can switch roles here.')}</span></div>`;
  }

  private overview() {
    const all = content.all();
    const count = (s: WorkflowStatus) => all.filter((i) => i.status === s).length;
    const waiting = all.filter((i) => i.status === 'in-review' || i.status === 'draft').slice(0, 6);
    const placeholders = all.filter((i) => i.placeholder && i.status === 'published').length;
    return html`${this.who()}
      <div class="tiles">${(Object.keys(STATUS) as WorkflowStatus[]).map((w) => html`<button @click=${() => { this.filter = w; router.go('/studio/library'); }}><b class="num">${count(w)}</b><span>${s(STATUS[w])}</span></button>`)}</div>
      <section><div class="head"><h2>${s('Waiting for someone')}</h2><a href="/studio/library">${s('Open Library')}</a></div>
        ${waiting.length ? waiting.map(this.item) : html`<ms-notice icon="check" heading=${s('Nothing is waiting')} text=${s('New uploads appear here as drafts, then move through review.')}><a class="btn solid" href="/studio/upload">${s('Upload something')}</a></ms-notice>`}</section>
      ${placeholders ? html`<p class="muted">${placeholders} ${s('published items are preview placeholders. Replace them before launch.')}</p>` : nothing}`;
  }

  private async move(i: ContentItem, step: Step) {
    if (!can(step.needs)) return;
    await this.store({ ...i, status: step.to, publishedAt: step.to === 'published' ? Date.now() : i.publishedAt }, `${s(STATUS[step.to])}: ${this.t(i.title)}`);
  }

  private async store(i: ContentItem, message: string) {
    try {
      await content.save(i);
      toast(message, 'success');
    } catch (e) {
      console.error('Studio could not save', e);
      toast(s('That change could not be saved on this device.'), 'error');
    }
  }

  private async discard(i: ContentItem) {
    if (!can('content.delete') || !confirm(`${s('Delete')} “${this.t(i.title)}” ${s('and its media? This cannot be undone.')}`)) return;
    try {
      await content.remove(i.id);
      toast(s('Deleted'), 'success');
    } catch (e) {
      console.error('Studio could not delete', e);
      toast(s('That item could not be deleted.'), 'error');
    }
  }

  private item = (i: ContentItem) => html`<article class="item">
    <ms-art seed=${i.series ?? i.id} .src=${i.image ?? ''}></ms-art>
    <div><h3>${this.t(i.title)}</h3><p class="muted small">${this.t(getModule(i.module)?.name)} · ${this.t(categoryName(i.category))} · ${i.source.name} · ${ago(i.publishedAt, this.locale)}</p>
      <p class="row" style="gap:6px;margin-top:6px"><span class="tag s-${i.status}">${s(STATUS[i.status])}</span>${i.rights.exclusive ? html`<span class="tag">${s('Exclusive')}</span>` : nothing}${i.geo ? html`<span class="tag"><ms-icon name="pin"></ms-icon>${this.t(describeGeo(i.geo))}</span>` : nothing}${i.integrity ? html`<span class="tag"><ms-icon name="shield"></ms-icon>${s('Fingerprinted')}</span>` : nothing}</p></div>
    <div class="row">${NEXT[i.status].filter((x) => can(x.needs)).map((x, n) => html`<button class="btn sm ${n === 0 && x.to === 'published' ? 'solid' : ''}" @click=${() => this.move(i, x)}><ms-icon name=${x.icon}></ms-icon>${s(x.label)}</button>`)}
      ${can('content.edit') ? html`<button class="btn icon sm" aria-label="${s('Edit')} ${this.t(i.title)}" aria-expanded=${this.editing === i.id} @click=${() => (this.editing = this.editing === i.id ? '' : i.id)}><ms-icon name="edit"></ms-icon></button>` : nothing}
      ${i.status === 'published' ? html`<a class="btn icon sm" aria-label="${s('View')} ${this.t(i.title)}" href=${itemHref(i)}><ms-icon name="right"></ms-icon></a>` : nothing}
      ${can('content.delete') && content.isStudio(i.id) ? html`<button class="btn icon sm danger" aria-label="${s('Delete')} ${this.t(i.title)}" @click=${() => this.discard(i)}><ms-icon name="trash"></ms-icon></button>` : nothing}</div>
    ${this.editing === i.id ? this.editor(i) : nothing}</article>`;

  private save(e: SubmitEvent, i: ContentItem) {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    const time = (k: string) => (text(k) ? new Date(text(k)).getTime() : undefined);
    const next: ContentItem = { ...i, title: { en: text('en') || i.title.en, st: text('st') || undefined }, summary: { en: text('sum'), st: text('sumst') || undefined } };
    if (can('rights.manage')) {
      const allow = f.getAll('allow').map(String);
      const block = f.getAll('block').map(String);
      const opensAt = time('opens'), closesAt = time('closes');
      if (opensAt && closesAt && closesAt <= opensAt) return toast(s('The end date must come after the start date.'), 'error');
      next.geo = allow.length || block.length ? { ...(allow.length && { allow }), ...(block.length && { block }) } : undefined;
      next.rights = { ...i.rights, exclusive: f.has('exclusive'), opensAt, closesAt };
    }
    this.editing = '';
    void this.store(next, s('Changes saved'));
  }

  private editor(i: ContentItem) {
    const places = [{ code: 'LS', name: { en: 'All of Lesotho', st: 'Lesotho lohle' } }, ...DISTRICTS, ...COUNTRIES.filter((c) => c.code !== 'XX')];
    const local = (t?: number) => (t ? new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
    const boxes = (name: 'allow' | 'block', title: string) => html`<details ?open=${!!i.geo?.[name]?.length}><summary style="cursor:pointer;font-weight:600;min-height:36px">${title}</summary><div class="row" style="gap:0 18px">${places.map((p) => html`<label class="check"><input type="checkbox" name=${name} value=${p.code} ?checked=${i.geo?.[name]?.includes(p.code)} />${this.t(p.name)}</label>`)}</div></details>`;
    return html`<form class="edit panel" @submit=${(e: SubmitEvent) => this.save(e, i)}><div class="form">
      <label class="field">${s('Title in English')}<input type="text" name="en" required maxlength="200" .value=${i.title.en} /></label><label class="field">${s('Title in Sesotho')}<input type="text" name="st" lang="st" maxlength="200" .value=${i.title.st ?? ''} /></label>
      <label class="field">${s('Summary in English')}<textarea name="sum" rows="2" maxlength="400" .value=${i.summary.en}></textarea></label><label class="field">${s('Summary in Sesotho')}<textarea name="sumst" lang="st" rows="2" maxlength="400" .value=${i.summary.st ?? ''}></textarea></label></div>
      ${can('rights.manage') ? html`<div class="form"><label class="field">${s('Available from')}<input type="datetime-local" name="opens" .value=${local(i.rights.opensAt)} /></label><label class="field">${s('Available until')}<input type="datetime-local" name="closes" .value=${local(i.rights.closesAt)} /></label></div>
        ${boxes('allow', s('Only allow these places'))}${boxes('block', s('Block these places'))}<label class="check"><input type="checkbox" name="exclusive" ?checked=${i.rights.exclusive} />${s('Only on Motsamai')}</label>` : html`<p class="muted small">${s('Rights and regions are set by a rights manager.')}</p>`}
      <div class="row"><button class="btn solid sm">${s('Save changes')}</button><button type="button" class="btn sm" @click=${() => (this.editing = '')}>${s('Cancel')}</button></div></form>`;
  }

  private libraryTab() {
    const q = this.text.trim().toLowerCase();
    const list = content.all().filter((i) => (this.filter === 'all' || i.status === this.filter) && (!q || `${i.title.en} ${i.title.st ?? ''} ${i.source.name}`.toLowerCase().includes(q)));
    return html`<div class="row"><input type="search" style="max-width:320px" placeholder=${s('Find by title or maker')} aria-label=${s('Find content')} .value=${this.text} @input=${(e: Event) => { this.text = (e.target as HTMLInputElement).value; this.limit = 20; }} />
      <div class="chips" role="group" aria-label=${s('Status')}>${(['all', ...Object.keys(STATUS)] as Array<WorkflowStatus | 'all'>).map((w) => html`<button class="chip" aria-pressed=${this.filter === w} @click=${() => { this.filter = w; this.limit = 20; }}>${s(w === 'all' ? 'All' : STATUS[w])}</button>`)}</div></div>
      <section><p class="muted small" role="status" style="margin-bottom:10px">${list.length} ${s('items')}</p>${list.slice(0, this.limit).map(this.item)}
      ${list.length > this.limit ? html`<button class="btn" @click=${() => (this.limit += 20)}>${s('Show more')}</button>` : nothing}
      ${list.length ? nothing : html`<ms-notice heading=${s('Nothing matches')} text=${s('Try another status or a shorter word.')}></ms-notice>`}</section>`;
  }

  private partners() {
    const stations = content.query({ kind: 'live-radio' });
    return html`<p class="lead">${s('Stations license special editions and recorded shows to Motsamai. Each delivery is fingerprinted, labelled and limited to the places in the agreement.')}</p>
      <div class="cards">${stations.map((st) => { const shows = content.all().filter((i) => i.source.id === st.source.id && i.kind === 'audio'); return html`<section class="panel"><h2>${this.t(st.title)}</h2><p class="muted">${this.t(st.summary)}</p>
        <p><b class="num">${shows.length}</b> ${s('delivered')}, <b class="num">${shows.filter((x) => x.rights.exclusive).length}</b> ${s('exclusive')}</p><p class="small">${this.t(describeGeo(st.geo))}</p><span class="tag" style="justify-self:start">${s('Sample agreement')}</span></section>`; })}</div>
      <section><h2 class="title" style="margin-bottom:12px">${s('How a show arrives')}</h2><ol class="cards">${[['Agree', 'Record who owns the show, how long Motsamai may carry it, and where.'], ['Deliver', 'The station uploads here, or drops files into its shared Google Drive folder.'], ['Protect', 'Motsamai fingerprints the original and mixes in the whistle and marks.'], ['Curate', 'An editor writes the page, chooses its place and publishes.']].map(([h, p]) => html`<li class="panel"><h3>${s(h)}</h3><p class="muted">${s(p)}</p></li>`)}</ol></section>`;
  }

  private people() {
    const admin = can('people.manage');
    return html`${this.who()}<section><h2 class="title" style="margin-bottom:12px">${s('People')}</h2>${members.value.map((m) => html`<div class="member"><div><b>${s(m.name)}</b><p class="muted small">${s(m.scope)}</p></div>
        <select aria-label="${s('Role for')} ${s(m.name)}" ?disabled=${!admin} @change=${(e: Event) => members.set(members.value.map((x) => (x.id === m.id ? { ...x, role: (e.target as HTMLSelectElement).value as RoleId } : x)))}>${Object.entries(ROLES).map(([id, r]) => html`<option value=${id} ?selected=${id === m.role}>${s(r.name)}</option>`)}</select>
        <button class="btn icon sm" aria-label="${s('Remove')} ${s(m.name)}" ?disabled=${!admin || (m.role === 'admin' && members.value.filter((x) => x.role === 'admin').length === 1)} @click=${() => members.set(members.value.filter((x) => x.id !== m.id))}><ms-icon name="trash"></ms-icon></button></div>`)}
        ${admin ? html`<form class="row" style="margin-top:16px" @submit=${this.addMember}><input type="text" name="name" required maxlength="80" placeholder=${s('Name')} aria-label=${s('Name')} style="max-width:260px" /><select name="role" aria-label=${s('Role')} style="width:auto">${Object.entries(ROLES).map(([id, r]) => html`<option value=${id}>${s(r.name)}</option>`)}</select><button class="btn solid">${s('Add person')}</button></form>` : html`<p class="muted small" style="margin-top:12px">${s('Only an administrator can change this list.')}</p>`}</section>
      <section><h2 class="title" style="margin-bottom:12px">${s('What each role can do')}</h2><div class="scroll"><table><thead><tr><th>${s('Permission')}</th>${Object.values(ROLES).map((r) => html`<th class="c">${s(r.name)}</th>`)}</tr></thead><tbody>${(Object.entries(PERMISSIONS) as Array<[Permission, string]>).map(([p, n]) => html`<tr><td>${s(n)}</td>${(Object.keys(ROLES) as RoleId[]).map((r) => html`<td class="c">${can(p, r) ? html`<ms-icon name="check"></ms-icon><span class="sr">${s('Yes')}</span>` : html`<span class="muted">${s('No')}</span>`}</td>`)}</tr>`)}</tbody></table></div></section>`;
  }

  private addMember = (e: SubmitEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const f = new FormData(form);
    members.set([...members.value, { id: crypto.randomUUID(), name: String(f.get('name')).trim(), role: String(f.get('role')) as RoleId, scope: 'Whole platform' }]);
    form.reset();
  };

  private storage() {
    return html`<p class="lead">${s('Every place media can live sits behind the same small interface, so changing storage never changes the app.')}</p><div class="cards">${adapters.map((a) => { const why = a.unavailable(); return html`<section class="panel"><h2>${s(a.name)}</h2><p class="muted">${s(a.about)}</p><p>${why ? html`<span class="tag">${s('Not connected')}</span>` : html`<span class="tag s-published"><ms-icon name="check"></ms-icon>${s('Ready')}</span>`}</p>${why ? html`<p class="small">${s(why)}</p>` : nothing}</section>`; })}</div>
      <p class="muted">${s('The connection plan is in docs/PLATFORM_PLAN.md.')}</p>`;
  }

  render() {
    const tab = this.route.rest[0];
    const body = tab === 'upload' ? html`<studio-upload></studio-upload>` : tab === 'library' ? this.libraryTab() : tab === 'partners' ? this.partners() : tab === 'people' ? this.people() : tab === 'storage' ? this.storage() : this.overview();
    return html`<div class="page" lang=${this.locale}>${body}</div>`;
  }
}
