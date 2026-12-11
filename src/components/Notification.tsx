import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import './Notification.scss';

type Tone = 'success' | 'error' | 'info';
interface Item { id: number; message: string; tone: Tone }

interface Ctx { notify: (message: string, tone?: Tone) => void }
const NotificationContext = createContext<Ctx>({ notify: () => undefined });

export const useNotification = () => useContext(NotificationContext);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);

  const notify = useCallback((message: string, tone: Tone = 'success') => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 3500);
  }, []);
  
  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <div className="notifications">
        {items.map((i) => (
          <div key={i.id} className={`notification notification--${i.tone}`}>
            {i.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}
