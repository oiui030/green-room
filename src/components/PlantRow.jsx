import { Link } from 'react-router-dom';
import { PlantIcon } from './Icon.jsx';
import { Gauge } from './Charts.jsx';
import { SPECIES } from '../lib/catalog.js';
import { moisture } from '../lib/insights.js';
import { plantName } from '../lib/schedule.js';

// One plant in a list: its shape, name, where it stands, and the watering gauge.
export default function PlantRow({ plant, today }) {
  const m = moisture(plant, today);
  const status = plant.rescue ? '구조 중' : m.label;
  return (
    <Link className={`prow ${m.state}`} to={`/plant/${plant.id}`} aria-label={`${plantName(plant)}, ${status}`}>
      <span className="disc"><PlantIcon kind={SPECIES[plant.species].icon} size={28} label="" /></span>
      <span className="grow col gap-2">
        <span className="title-s">{plantName(plant)}</span>
        <span className="prow-state">{status}</span>
      </span>
      <Gauge m={m} />
    </Link>
  );
}
