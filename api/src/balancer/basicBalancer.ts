import fetchWithProxy from './getProxy';

import type { BalancerResult } from './types';

interface X {
    tokenHeader?: string;
    extraHeaders?: Record<string, string>;
    validCode?: number;
    invalidCode?: number | number[];
    method?: 'GET' | 'POST';
    body?: string;
    customText?: string;
}

const createBasicBalancer = (url: string, x: X = {}) => async (token: string, useProxy: boolean): Promise<BalancerResult> => {
    const response = await (useProxy ? fetchWithProxy : fetch)(url, {
        method: x.method || 'GET',
        headers: {
            ...(x.tokenHeader ? { [x.tokenHeader]: token } : { 'Authorization': `Bearer ${token}` }),
            ...x.extraHeaders
        },
        body: x.body,
        signal: AbortSignal.timeout(5000)
    });

    const code = response.status;

    if (typeof x.invalidCode === 'object' && x.invalidCode.includes(code)) return [1, 'invalid_key'];
    else if (typeof x.invalidCode === 'number' && code === x.invalidCode) return [1, 'invalid_key'];
    else if (code === 401 || code === 402) return [1, 'invalid_key'];

    if (code === (x.validCode || 200)) return [0, x.customText || 'Valid'];

    console.log(`[balancer -> ${url}]: unknown response`, code, await response.text());
    return [2, 'unknown res'];
};

export default createBasicBalancer;