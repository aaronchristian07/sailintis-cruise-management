import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Key, Mail, RefreshCw, Copy, CheckCircle } from "react-feather";

const ResetPasswordPage = () => {
    const [identifier, setIdentifier] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ identifier: string; newPassword: string } | null>(null);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isEmail = identifier.includes("@");

    const handleReset = async () => {
        if (!identifier.trim()) {
            setError("Enter a crew username or passenger email.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const raw = await invoke<string>("reset_user_password", {
                data: { identifier: identifier.trim() },
            });
            const sep = raw.indexOf("::");
            const id = raw.substring(0, sep);
            const pw = raw.substring(sep + 2);
            setResult({ identifier: id, newPassword: pw });
        } catch (err) {
            setError(String(err));
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = () => {
        if (!result) return;
        navigator.clipboard.writeText(result.newPassword);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex flex-col p-6 max-w-2xl mx-auto w-full">
            <div className="flex items-center gap-3 mb-2">
                <Key className="text-blue-600" size={28} />
                <h1 className="text-3xl font-bold text-black">Reset Password</h1>
            </div>
            <p className="text-sm text-gray-500 mb-6">
                Enter a crew username (e.g. <span className="font-mono">XX001</span>) or a
                passenger email address. A secure random password will be generated and stored.
                Copy it to send via email or the built-in email feature.
            </p>

            <div className="border-b border-gray-200 mb-6" />

            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        {isEmail ? "Passenger Email" : "Crew Username / Identifier"}
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
                            {isEmail ? <Mail size={16} /> : <Key size={16} />}
                        </div>
                        <input
                            type="text"
                            placeholder="XX001 or passenger@email.com"
                            value={identifier}
                            onChange={(e) => {
                                setIdentifier(e.target.value);
                                setError(null);
                                setResult(null);
                            }}
                            className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                        />
                    </div>
                    {error && (
                        <p className="text-xs text-red-600 font-medium mt-1">{error}</p>
                    )}
                </div>

                <button
                    onClick={handleReset}
                    disabled={isLoading || !identifier.trim()}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all text-sm self-start"
                >
                    <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
                    {isLoading ? "Resetting..." : "Generate & Reset Password"}
                </button>
            </div>

            {result && (
                <div className="mt-6 bg-emerald-50 border border-emerald-300 rounded-xl p-6 shadow-sm animate-fadeIn">
                    <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="text-emerald-600" size={20} />
                        <h2 className="text-base font-bold text-emerald-800">
                            Password Reset Successful
                        </h2>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                                Account
                            </span>
                            <span className="font-mono text-sm text-gray-800 bg-white border border-gray-200 rounded-lg px-3 py-2">
                                {result.identifier}
                            </span>
                        </div>

                        <div className="flex flex-col gap-1">
                            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                                New Password
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-sm text-gray-800 bg-white border border-gray-200 rounded-lg px-3 py-2 flex-1 select-all">
                                    {result.newPassword}
                                </span>
                                <button
                                    onClick={handleCopy}
                                    className="p-2 text-gray-500 hover:text-blue-600 bg-white border border-gray-200 rounded-lg transition-colors"
                                    title="Copy to clipboard"
                                >
                                    {copied ? (
                                        <CheckCircle size={16} className="text-emerald-600" />
                                    ) : (
                                        <Copy size={16} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <p className="text-xs text-emerald-700 mt-1 border-t border-emerald-200 pt-3">
                            Send this password to the user via email. The system has already stored the
                            hashed version. Instruct the recipient to change it on next login.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResetPasswordPage;
