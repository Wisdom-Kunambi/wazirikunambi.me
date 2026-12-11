/** Requests from the admin. Throws ApiError with a message that can be shown as is. */
export class ApiError extends Error {
    constructor(
        message: string,
        readonly errors: Record<string, string> = {},
    ) {
        super(message);
    }
}

function csrfToken(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(url, {
            ...init,
            credentials: 'same-origin',
            headers: { Accept: 'application/json', 'X-XSRF-TOKEN': csrfToken(), ...init.headers },
        });
    } catch {
        throw new ApiError('Could not reach the server. Check your internet connection and try again.');
    }

    const data = await response.json().catch(() => null);
    if (response.ok && data) return data as T;

    if (response.status === 401 || response.status === 419) {
        throw new ApiError('Your session has ended. Sign in again in a new tab, then come back here and try again. Your changes are still on this page.');
    }
    if (response.status === 413) throw new ApiError('That file is too large for the server.');

    // Laravel lists several messages per field; one is enough.
    const errors = Object.fromEntries(Object.entries(data?.errors ?? {}).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
    throw new ApiError(
        Object.values(errors)[0] && Object.keys(errors).length === 1 ? (Object.values(errors)[0] as string) : (data?.message ?? `The server could not do that (error ${response.status}).`),
        errors as Record<string, string>,
    );
}

export const apiGet = <T>(url: string) => request<T>(url, { method: 'GET' });

export const apiPost = <T>(url: string, body: unknown = {}) =>
    body instanceof FormData
        ? request<T>(url, { method: 'POST', body })
        : request<T>(url, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } });
