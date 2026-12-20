import type { BalancerResult } from '../types';

export default async function httpsProxy(proxy: string, _useProxy: boolean): Promise<BalancerResult> {
    try {
        if (typeof proxy !== 'string') return [2, 'not string'];

        const url = new URL(proxy.startsWith('http') ? proxy : `http://${proxy}`);
        url.protocol = 'http:';

        const inferredPort = url.port || proxy.match(/:(\d+)$/)?.[1];
        if (!inferredPort) {
            console.log('cannot infer port for', proxy);
            return [2, 'cant guess port'];
        }

        const port = parseInt(inferredPort, 10);
        if (!port || port < 1 || port > 65535) {
            console.log('port is invalid', port);
            return [2, 'invalid port'];
        }

        for (let i = 0; i < 3; i++) {
            const attempt = await fetch('https://myip.wtf/text', {
                proxy,
                signal: AbortSignal.timeout(10_000),
                tls: { rejectUnauthorized: false }
            });
            if (attempt.status === 407) return [1, '407'];
            else if (attempt.status === 402) return [1, '402'];
            else if (attempt.ok) return [0, 'valid'];
            else console.log('proxy failure', attempt);
            await new Promise(res => setTimeout(res, 1000));
        }

        console.log('proxy failed all attempts', proxy);
        return [2, 'failed 3x'];
    } catch (e: any) {
        if (e?.status === 407) return [1, '407'];
        else if (e?.status === 402) return [1, '402'];
        else if (e instanceof Error && e.name === 'TimeoutError') return [2, 'timeout'];
        return [2, 'error'];
    }
}
