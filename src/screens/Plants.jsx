import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { BackLink, Page } from '../components/Shell.jsx';
import PlantRow from '../components/PlantRow.jsx';
import { useStore } from '../lib/store.jsx';
import { todayStr } from '../lib/dates.js';
import { moisture } from '../lib/insights.js';
import { plantName } from '../lib/schedule.js';

const FILTERS = [['all', '전체'], ['due', '물 줄 때'], ['rescue', '구조 중']];

// Every plant in the room with its watering gauge, searchable and filterable.
export default function Plants() {
  const { state } = useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const today = todayStr();
  const q = query.trim();
  const shown = state.plants.filter((p) => {
    if (q && !plantName(p).includes(q)) return false;
    if (filter === 'due') return moisture(p, today).state === 'due';
    if (filter === 'rescue') return Boolean(p.rescue);
    return true;
  });

  return (
    <Page tabs>
      <BackLink to="/home" label="내 방" />
      <div className="row between">
        <div className="col gap-2">
          <h1 className="h1 sm">내 식물</h1>
          <span className="note">{state.plants.length}개와 함께 살아요</span>
        </div>
        <Link className="icon-btn" to="/discover" aria-label="식구 늘리기"><Icon name="plus" size={24} width={2.4} /></Link>
      </div>

      {state.plants.length === 0 ? (
        <div className="card col gap-8">
          <span className="title-s">아직 식구가 없어요</span>
          <span className="note">도감에서 내 방에 맞는 식물을 골라봐요.</span>
          <Link className="btn primary" to="/discover">도감 보러 가기</Link>
        </div>
      ) : (
        <>
          <label className="search">
            <Icon name="search" size={20} width={2.2} color="var(--gray)" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="이름으로 찾기" aria-label="이름으로 찾기" />
          </label>
          <div className="chips scroll" role="group" aria-label="상태로 거르기">
            {FILTERS.map(([key, label]) => (
              <button key={key} type="button" className={`chip${filter === key ? ' on' : ''}`} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
            ))}
          </div>
          <div className="col gap-8">
            {shown.map((p) => <PlantRow key={p.id} plant={p} today={today} />)}
          </div>
          {shown.length === 0 && <span className="note">조건에 맞는 식물이 없어요.</span>}
          <span className="note">물 상태는 마지막으로 물 준 날로 어림한 값이에요. 흙을 만져보는 게 가장 정확해요.</span>
        </>
      )}
    </Page>
  );
}
