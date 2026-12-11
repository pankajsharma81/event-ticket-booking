import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../lib/api';

export const useApiList = <T>(path: string) => {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false;
        api.get<T[]>(path)
            .then((result) => {
                if (cancelled) return;
                setData(result);
                setError('');
            })
            .catch((err) => !cancelled && setError(getErrorMessage(err)))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, [path, reloadKey]);

    return { data, loading, error, setError, reload: () => setReloadKey((k) => k + 1) };
};