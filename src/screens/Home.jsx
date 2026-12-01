import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon, { PlantIcon } from '../components/Icon.jsx';
import { Page } from '../components/Shell.jsx';
import Frog from '../components/Frog.jsx';
import FrogSheet from '../components/FrogSheet.jsx';
import { DONE_LABEL, doneMessage, taskNote } from '../components/TaskCard.jsx';
import { useStore } from '../lib/store.jsx';
import { SPECIES, SPECIES_KEYS, fitFor } from '../lib/catalog.js';
import { SYMPTOMS } from '../lib/rescue.js';
import { todayStr, relativeLabel } from '../lib/dates.js';
import { allTasks, dueTasks, plantName, taskTitle } from '../lib/schedule.js';
import { moisture, overview, urgency, weekCare } from '../lib/insights.js';
import { photoEnabled } from '../lib/diagnose.js';
import { WeekBlocks } from '../components/Charts.jsx';
import PlantRow from '../components/PlantRow.jsx';

export default function Home() {
  const { state, act } = useStore();
  // Which talk the frog opens with: 'menu', 'sick', 'water' or 'photo'. Null when closed.
  const [sheet, setSheet] = useState(null);
  const today = todayStr();
  const due = dueTasks(state.plants, today);
  const first = due[0];
  const view = overview(state, today);
  const thirsty = state.plants.filter((p) => moisture(p, today).state === 'due').length;
  // Today's first task is in the card above, so the list starts after it.
  const upcoming = allTasks(state.plants).filter((t) => !(first && t.plantId === first.plantId && t.type === first.type)).slice(0, 3);
  const week = weekCare(state.logs, today);
  // With nothing due, an unfinished rescue plan is what today is about.
  const rescued = !first && state.plants.find((p) => p.rescue && p.rescue.done.length < SYMPTOMS[p.rescue.symptom].steps.length);
  const headline = state.plants.length === 0 ? '첫 식구를 기다려요' : first ? '오늘은 돌보는 날' : rescued ? '구조 작전 중' : '오늘은 쉬는 날';
  const picks = state.plants.length === 0
    ? SPECIES_KEYS.map((k) => ({ key: k, fit: fitFor(k, state.profile) })).sort((a, b) => b.fit.score - a.fit.score).slice(0, 3)
    : [];

  const plant = first && state.plants.find((p) => p.id === first.plantId);
  const title = state.plants.length === 0 ? '아직 식구가 없어요' : first ? taskTitle(first, plant) : rescued ? `${plantName(rescued)} 구조 작전` : '오늘 할 일 없음';
  const note = state.plants.length === 0 ? '도감에서 첫 식물을 골라봐요' : first ? taskNote(first, plant)
    : rescued ? `${SYMPTOMS[rescued.rescue.symptom].steps.length}개 중 ${rescued.rescue.done.length}개 했어요`
    : '구경만 하고 가도 돼요';

  return (
    <Page tabs>
      <div className="row between">
        <div className="col gap-2">
          <h1 className="h1 sm">초록방</h1>
          <span className="note">{state.plants.length > 0 ? '집사님, 오늘 초록방 소식이에요' : '집사님, 어서 와요'}</span>
        </div>
        <Link className="icon-btn" to="/care" aria-label="돌봄 달력">
          <Icon name="bell" size={24} width={2.2} />
        </Link>
      </div>

      <div className={`hero${state.plants.length > 0 ? ' compact' : ''}`}>
        <span className="hero-frog"><Frog size={state.plants.length > 0 ? 124 : 170} ring={state.plants.length > 0 ? 7 : 9} /></span>
        <div className="hero-text">
          <span className="tag dark">{headline}</span>
          <span className="h1">{title}</span>
          <span className="hero-note">{note}</span>
        </div>
        {first && (
          <button type="button" className="btn primary" onClick={() => act({ type: first.type, id: plant.id }, doneMessage(first.type, plant))}>
            {DONE_LABEL[first.type]}
          </button>
        )}
        {rescued && <Link className="btn primary" to={`/plan/${rescued.id}`}>이어가기</Link>}
        {state.plants.length === 0 && <Link className="btn primary" to="/discover">도감 보러 가기</Link>}
      </div>

      {picks.length > 0 && (
        <>
          <div className="section-head">
            <span className="label">내 방에 맞는 친구</span>
            <Link className="textlink ink" to="/discover">전부 보기</Link>
          </div>
          <div className="tiles">
            {picks.map(({ key, fit }) => (
              <Link key={key} className="tile" to={`/species/${key}`}>
                <span className="tile-blob"><PlantIcon kind={SPECIES[key].icon} size={54} label="" /></span>
                <span className="tile-name">{SPECIES[key].name}</span>
                <span className="tile-state">{fit.label}</span>
              </Link>
            ))}
          </div>
          <Link className="rowcard" to="/discover?mode=mine">
            <span className="disc sm"><Icon name="sprout" size={20} width={2.2} /></span>
            <span className="grow col gap-2"><span>이미 키우는 식물이 있어요</span><span className="note">등록하면 물 줄 날을 챙겨줘요</span></span>
            <Icon name="chev" size={20} width={2.4} color="var(--gray)" />
          </Link>
        </>
      )}

      {state.plants.length > 0 && (
        <>
          <div className="kpis" aria-label="한눈에 보기">
            <Link className="kpi" to="/care">
              <span className="kpi-label">오늘 할 일</span>
              <span className="kpi-num">{view.due}</span>
              <span className="kpi-sub">{view.due > 0 ? '지금 해요' : '다 했어요'}</span>
            </Link>
            <Link className="kpi" to="/plants">
              <span className="kpi-label">내 식물</span>
              <span className="kpi-num">{view.plants}</span>
              <span className="kpi-sub">{thirsty > 0 ? `${thirsty}개가 목말라요` : '모두 무탈해요'}</span>
            </Link>
            <Link className="kpi" to={view.rescues[0] ? `/plan/${view.rescues[0].id}` : '/plants'}>
              <span className="kpi-label">구조 중</span>
              <span className="kpi-num">{view.rescues.length}</span>
              <span className="kpi-sub">{view.rescues.length > 0 ? '작전 진행 중' : '아픈 곳 없어요'}</span>
            </Link>
          </div>

          <div className="askbox">
            <button type="button" className="ask-field" onClick={() => setSheet('menu')}>
              <Frog size={36} ring={3} tone="lime" />
              <span className="grow">오늘 뭘 도와드릴까요?</span>
              <span className="ask-send"><Icon name="send" size={20} width={2.6} /></span>
            </button>
            <div className="ask-chips">
              {photoEnabled() && <button type="button" className="ask-chip" onClick={() => setSheet('photo')}><Icon name="camera" size={16} width={2.2} />사진 진단</button>}
              <button type="button" className="ask-chip" onClick={() => setSheet('sick')}><Icon name="sos" size={16} width={2.2} />어딘가 이상해요</button>
              <button type="button" className="ask-chip" onClick={() => setSheet('water')}><Icon name="drop" size={16} width={2.2} />물 줄 날</button>
            </div>
          </div>

          <div className="section-head">
            <span className="label">내 식물 {state.plants.length}</span>
            <Link className="textlink ink" to="/plants">전부 보기</Link>
          </div>
          <div className="col gap-8">
            {state.plants.slice(0, 4).map((p) => <PlantRow key={p.id} plant={p} today={today} />)}
          </div>
          <span className="note">물 상태는 마지막으로 물 준 날로 어림한 값이에요.</span>

          {upcoming.length > 0 && (
            <>
              <div className="section-head">
                <span className="label">곧 할 일</span>
                <Link className="textlink ink" to="/care">달력 보기</Link>
              </div>
              <div className="card tasklist">
                {upcoming.map((t) => {
                  const u = urgency(t.due, today);
                  return (
                    <div key={t.plantId + t.type} className="taskline">
                      <span className="disc sm"><Icon name={t.type === 'water' ? 'drop' : 'leaf'} size={20} width={2.2} /></span>
                      <span className="grow col gap-2">
                        <span className="title-s">{taskTitle(t, state.plants.find((p) => p.id === t.plantId))}</span>
                        <span className="note">{relativeLabel(t.due, today)}</span>
                      </span>
                      <span className={`urgency ${u.key}`}>{u.label}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="section-head">
            <span className="label">이번 주 돌봄</span>
            <span className="note">{week.reduce((n, d) => n + d.count, 0)}번</span>
          </div>
          <div className="card"><WeekBlocks days={week} /></div>
        </>
      )}
      {sheet && <FrogSheet intent={sheet} onClose={() => setSheet(null)} />}
    </Page>
  );
}
