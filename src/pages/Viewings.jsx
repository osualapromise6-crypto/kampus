import { Link } from 'react-router-dom';
import { useApp, useActions } from '../store/AppStore';
import Icon from '../components/Icon';
import { Empty, Badge } from '../components/ui';
import { formatDate, timeAgo, pluralise } from '../lib/format';
import { cn } from '../lib/cn';

const STATUS = {
  pending: { label: 'Awaiting confirmation', tone: 'quiet' },
  accepted: { label: 'Confirmed', tone: 'forest' },
  declined: { label: 'Declined', tone: 'quiet' },
  cancelled: { label: 'Cancelled', tone: 'quiet' },
};

export default function Viewings() {
  const { state } = useApp();
  const a = useActions();
  const list = state.viewings;

  const upcoming = list.filter((v) => v.status !== 'cancelled' && v.status !== 'declined');
  const past = list.filter((v) => v.status === 'cancelled' || v.status === 'declined');

  return (
    <div className="shell py-xl">
      <p className="text-button-sm uppercase text-ink-soft">Inspections</p>
      <h1 className="mt-xxs text-display-sm">Viewing requests</h1>
      <p className="mt-xs max-w-prose text-body-md text-ink-soft">
        Never pay for a room you have not walked through. Bring someone with you.
      </p>

      {list.length === 0 ? (
        <div className="mt-xl">
          <Empty
            icon="calendar"
            title="No viewings booked"
            body="On any listing, choose “Book viewing”, pick a date and time, and say how many people are coming."
            action={<Link to="/search" className="btn-secondary">Find a place to view</Link>}
          />
        </div>
      ) : (
        <>
          <section className="mt-xl">
            <h2 className="mb-md text-body-lg font-semibold">Upcoming ({upcoming.length})</h2>
            <ul className="space-y-md">
              {upcoming.map((v) => (
                <li key={v.id} className="rounded-lg bg-paper p-md shadow-card">
                  <div className="flex flex-wrap items-start gap-md">
                    <Link to={`/property/${v.propertyId}`} className="h-[84px] w-[110px] shrink-0 overflow-hidden rounded-sm bg-hairline">
                      <img src={v.image} alt="" className="h-full w-full object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-xs">
                        <Link to={`/property/${v.propertyId}`} className="text-body-lg font-semibold transition-colors duration-fast hover:text-accent-lavender">
                          {v.propertyTitle}
                        </Link>
                        <Badge tone={STATUS[v.status].tone} icon={v.status === 'accepted' ? 'check' : 'clock'}>
                          {STATUS[v.status].label}
                        </Badge>
                      </div>
                      <div className="mt-sm grid gap-sm sm:grid-cols-3">
                        {[
                          { icon: 'calendar', label: 'Date', value: formatDate(v.date) },
                          { icon: 'clock', label: 'Time', value: v.time },
                          { icon: 'users', label: 'Attending', value: pluralise(v.people, 'person', 'people') },
                        ].map((d) => (
                          <div key={d.label} className="rounded-md bg-canvas px-sm py-xs">
                            <p className="flex items-center gap-xxs text-caption-md uppercase text-ink-soft">
                              <Icon name={d.icon} size={11} /> {d.label}
                            </p>
                            <p className="mt-xxs text-body-md font-medium">{d.value}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-sm flex flex-wrap items-center gap-xs">
                        <span className="text-body-sm text-ink-soft">
                          With {v.agent} · requested {timeAgo(v.at)}
                        </span>
                        <div className="ml-auto flex gap-xs">
                          {v.status === 'pending' && (
                            <button onClick={() => a.setViewingStatus(v.id, 'accepted')} className="btn-secondary btn-sm">
                              Simulate accept
                            </button>
                          )}
                          <button onClick={() => a.setViewingStatus(v.id, 'cancelled')} className="btn-secondary btn-sm">
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {v.status === 'accepted' && (
                    <div className="mt-md flex items-start gap-xs rounded-md bg-cloud px-md py-sm">
                      <Icon name="shield" size={16} className="mt-[2px] shrink-0" />
                      <p className="text-body-sm">
                        Confirmed. Take a photo of the meter reading and the room condition on the day,
                        and do not transfer any money at the gate.
                      </p>
                    </div>
                  )}
                </li>
              ))}
              {upcoming.length === 0 && (
                <li className="rounded-md bg-paper p-lg text-body-md text-ink-soft shadow-card">
                  Nothing upcoming.
                </li>
              )}
            </ul>
          </section>

          {past.length > 0 && (
            <section className="mt-xxl">
              <h2 className="mb-md text-body-lg font-semibold">Closed ({past.length})</h2>
              <ul className="space-y-sm">
                {past.map((v) => (
                  <li key={v.id} className={cn('flex flex-wrap items-center gap-md rounded-md bg-paper p-sm shadow-card opacity-70')}>
                    <img src={v.image} alt="" className="h-[48px] w-[64px] rounded-sm object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-md font-medium">{v.propertyTitle}</p>
                      <p className="text-caption-md text-ink-soft">
                        {formatDate(v.date)} at {v.time} · {STATUS[v.status].label}
                      </p>
                    </div>
                    <Link to={`/property/${v.propertyId}`} className="btn-secondary btn-sm">Rebook</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
