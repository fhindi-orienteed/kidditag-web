declare global {
  interface Window {
    Paddle?: {
      Environment: {
        set: (env: 'sandbox' | 'production') => void;
      };
      Initialize: (options: {
        token: string;
        eventCallback?: (event: any) => void;
      }) => void;
      Checkout: {
        open: (options: {
          items: Array<{ priceId: string; quantity: number }>;
          customer?: { email?: string };
          customData?: Record<string, string>;
          settings?: {
            displayMode?: 'overlay' | 'inline';
            theme?: 'light' | 'dark';
            locale?: string;
          };
        }) => void;
      };
    };
  }
}

let paddleScriptPromise: Promise<void> | null = null;
let paddleInitialized = false;
let currentCheckoutCompletedHandler: (() => void) | null = null;

function loadPaddleScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.Paddle) return Promise.resolve();
  if (paddleScriptPromise) return paddleScriptPromise;

  paddleScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://cdn.paddle.com/paddle/v2/paddle.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Paddle.js')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Paddle.js'));
    document.head.appendChild(script);
  });

  return paddleScriptPromise;
}

export function isPaddleClientConfigured(): boolean {
  return Boolean(import.meta.env.VITE_PADDLE_CLIENT_TOKEN?.trim());
}

export async function openPaddleCheckout(params: {
  priceId: string;
  email?: string | null;
  accountId: number | string;
  userId?: number | string;
  env?: 'sandbox' | 'production';
  locale?: string;
  onCompleted?: () => void;
}): Promise<void> {
  const clientToken = import.meta.env.VITE_PADDLE_CLIENT_TOKEN?.trim();
  if (!clientToken) {
    throw new Error(
      'Paddle client token is not configured yet (set VITE_PADDLE_CLIENT_TOKEN in kidditag-web/.env).'
    );
  }

  await loadPaddleScript();

  if (!window.Paddle) {
    throw new Error('Paddle.js failed to initialize.');
  }

  currentCheckoutCompletedHandler = params.onCompleted || null;

  if (!paddleInitialized) {
    const targetEnv =
      params.env ||
      (import.meta.env.VITE_PADDLE_ENV === 'production' ? 'production' : 'sandbox');

    if (targetEnv === 'sandbox') {
      window.Paddle.Environment.set('sandbox');
    }

    window.Paddle.Initialize({
      token: clientToken,
      eventCallback: (event: any) => {
        if (event?.name === 'checkout.completed') {
          currentCheckoutCompletedHandler?.();
        }
      },
    });
    paddleInitialized = true;
  }

  window.Paddle.Checkout.open({
    items: [{ priceId: params.priceId, quantity: 1 }],
    ...(params.email ? { customer: { email: params.email } } : {}),
    customData: {
      accountId: String(params.accountId),
      ...(params.userId ? { userId: String(params.userId) } : {}),
    },
    settings: {
      displayMode: 'overlay',
      theme: 'light',
      ...(params.locale ? { locale: params.locale } : {}),
    },
  });
}
