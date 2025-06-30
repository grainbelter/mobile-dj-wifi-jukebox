import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  options: {
    url: string;
    method: string;
    data?: unknown | undefined;
  }
): Promise<any> {
  console.log(`🔄 API Request: ${options.method} ${options.url}`);
  console.log('📍 Current location:', window.location.href);
  
  try {
    const res = await fetch(options.url, {
      method: options.method,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...(options.data ? {} : {})
      },
      body: options.data ? JSON.stringify(options.data) : undefined,
      credentials: "include",
    });

    console.log(`📡 Response status: ${res.status} ${res.statusText}`);
    console.log('📡 Response headers:', Object.fromEntries(res.headers.entries()));

    await throwIfResNotOk(res);
    const result = await res.json();
    console.log('✅ API Success:', result);
    return result;
  } catch (error) {
    console.error('❌ API Error:', error);
    console.error('🔍 Error details:', {
      message: error instanceof Error ? error.message : String(error),
      url: options.url,
      method: options.method,
      userAgent: navigator.userAgent
    });
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
