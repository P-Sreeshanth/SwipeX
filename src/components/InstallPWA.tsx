import React from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const InstallPWA: React.FC = () => {
    const { isPWAInstallable, promptInstall } = usePWAInstall();

    return (
        <>
            {isPWAInstallable && (
                <div className="fixed bottom-4 right-4 bg-white p-4 rounded shadow-lg">
                    <p className="mb-2">Install SwipeX for a better experience!</p>
                    <button
                        onClick={promptInstall}
                        className="bg-blue-500 text-white px-4 py-2 rounded"
                    >
                        Install
                    </button>
                </div>
            )}
        </>
    );
};

export default InstallPWA;