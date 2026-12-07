import { Link } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import Icon from '../components/Icon';
import { Empty, Avatar } from '../components/ui';
import { timeAgo } from '../lib/format';

export default function Enquiries() {
  const { state } = useApp();
  const list = state.enquiries;

  return (
    <div className="shell py-xl">
      <p className="text-button-sm uppercase text-ink-soft">Your conversations</p>
      <h1 className="mt-xxs text-display-sm">Enquiries</h1>
      <p className="mt-xs max-w-prose text-body-md text-ink-soft">
        Every message you have sent to a landlord or agent, and where it stands.
      </p>

      {list.length === 0 ? (
        <div className="mt-xl">
          <Empty
            icon="chat"
            title="No enquiries yet"
            body="Open any listing and use “Send enquiry” to ask about availability, price or the real state of light and water."
            action={<Link to="/search" className="btn-secondary">Browse listings</Link>}
          />
        </div>
      ) : (
        <ul className="mt-xl space-y-md">
          {list.map((e) => (
            <li key={e.id} className="rounded-lg bg-paper p-md shadow-card">
              <div className="flex flex-wrap items-start gap-md">
                <Link to={`/property/${e.propertyId}`} className="h-[76px] w-[100px] shrink-0 overflow-hidden rounded-sm bg-hairline">
                  <img src={e.image} alt="" className="h-full w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-xs">
                    <Link to={`/property/${e.propertyId}`} className="text-body-lg font-semibold transition-colors duration-fast hover:text-accent-lavender">
                      {e.propertyTitle}
                    </Link>
                    <span className="badge-quiet">
                      <Icon name="clock" size={11} /> {timeAgo(e.at)}
                    </span>
                  </div>
                  <p className="mt-xxs flex items-center gap-xs text-body-sm text-ink-soft">
                    <Avatar name={e.agent} size={22} /> {e.agent}
                  </p>
                  <p className="mt-sm rounded-md bg-canvas px-md py-sm text-body-md">“{e.message}”</p>
                  <div className="mt-sm flex flex-wrap items-center gap-md">
                    <span className="flex items-center gap-xxs text-body-sm text-accent-forest">
                      <Icon name="check" size={14} strokeWidth={2.6} /> Delivered
                    </span>
                    <span className="text-body-sm text-ink-soft">Awaiting reply</span>
                    <Link to={`/property/${e.propertyId}`} className="ml-auto btn-secondary btn-sm">
                      Open listing
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
