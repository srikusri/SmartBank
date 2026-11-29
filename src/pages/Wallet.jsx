import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiCamera, FiDownload, FiShield, FiX, FiCopy } from 'react-icons/fi';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';
import { QRCodeCanvas as QRCode } from 'qrcode.react';
import { Scanner } from '@yudiel/react-qr-scanner';
import PinPad from '../components/PinPad';
import SuccessReceipt from '../components/SuccessReceipt';
import { formatINR, maskAccount } from '../utils/format';

const inputStyle = {
    width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid var(--border-color)',
    background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '18px'
};

const Wallet = () => {
    const { state, updateBalance, setWalletPin, verifyWalletPin } = useBank();
    const { toast } = useToast();
    const [searchParams] = useSearchParams();
    const { user, balance, pin } = state;

    // Modes: home, set_pin, receive, confirm_payment, scan_qr
    const [mode, setMode] = useState(searchParams.get('mode') === 'receive' ? 'receive' : 'home');

    // PIN setup: current (if resetting) -> math -> new -> confirm
    const [pinStep, setPinStep] = useState('math');
    const [mathProblem, setMathProblem] = useState({ q: '', a: 0 });
    const [mathAnswer, setMathAnswer] = useState('');
    const [newPin, setNewPin] = useState('');

    // Transaction state
    const [amount, setAmount] = useState('');
    const [qrData, setQrData] = useState(null);
    const [scannedData, setScannedData] = useState(null); // { amount, id, senderName, verificationCode }
    const [paidMeta, setPaidMeta] = useState(null); // { id, ref, date } once paid
    const [generatedCode, setGeneratedCode] = useState('');
    const [receiverConfirmCode, setReceiverConfirmCode] = useState('');
    const [scanError, setScanError] = useState('');

    const generateMathProblem = () => {
        const a = Math.floor(Math.random() * 10) + 1;
        const b = Math.floor(Math.random() * 10) + 1;
        setMathProblem({ q: `${a} + ${b} = ?`, a: a + b });
        setMathAnswer('');
    };

    const startPinSetup = () => {
        setNewPin('');
        setPinStep(pin ? 'current' : 'math');
        generateMathProblem();
        setMode('set_pin');
    };

    useEffect(() => {
        document.title = 'Pay · SmartBank';
    }, []);

    const goHome = () => {
        setMode('home');
        setAmount('');
        setQrData(null);
        setScannedData(null);
        setPaidMeta(null);
        setScanError('');
    };

    // ----- PIN setup -----
    const handleMath = (e) => {
        e.preventDefault();
        if (parseInt(mathAnswer, 10) !== mathProblem.a) {
            toast('Incorrect answer — try this one!', 'error');
            generateMathProblem();
            return;
        }
        setPinStep('new');
    };

    const handleNewPin = (entered) => {
        setNewPin(entered);
        setPinStep('confirm');
        return true;
    };

    const handleConfirmPin = (entered) => {
        if (entered !== newPin) {
            toast('PINs do not match. Start again.', 'error');
            setNewPin('');
            setPinStep('new');
            return true;
        }
        setWalletPin(entered);
        toast('Secret Key saved', 'success');
        goHome();
        return true;
    };

    // ----- Receive -----
    const handleGenerateQR = (e) => {
        e.preventDefault();
        if (!amount || parseFloat(amount) <= 0) {
            toast('Enter an amount greater than ₹0', 'error');
            return;
        }

        // 4-digit verification code the sender reads out to the receiver
        const code = Math.floor(1000 + Math.random() * 9000).toString();
        setGeneratedCode(code);

        setQrData(JSON.stringify({
            type: 'smartbank_transfer',
            amount: parseFloat(amount),
            id: Date.now(),
            senderName: user?.name || 'User',
            verificationCode: code
        }));
    };

    const handleReceiveConfirmation = (e) => {
        e.preventDefault();
        if (receiverConfirmCode === generatedCode) {
            updateBalance(parseFloat(amount), `Received via QR`, 'credit', 'Transfers');
            toast(`Payment verified! Received ${formatINR(amount)}`, 'success');
            setReceiverConfirmCode('');
            setGeneratedCode('');
            goHome();
        } else {
            toast('Incorrect code. Ask the sender to check their screen.', 'error');
        }
    };

    // ----- Pay -----
    const handleScan = (result) => {
        const rawValue = result?.[0]?.rawValue;
        if (!rawValue) return;
        try {
            const data = JSON.parse(rawValue);
            if (data.type === 'smartbank_transfer') {
                setScannedData(data);
                setPaidMeta(null);
                setMode('confirm_payment');
            } else {
                setScanError('Invalid SmartBank QR code');
            }
        } catch {
            setScanError('Invalid QR data format');
        }
    };

    const handlePayPin = (entered) => {
        if (!verifyWalletPin(entered)) {
            toast('Incorrect PIN', 'error');
            return false;
        }
        if (balance < scannedData.amount) {
            toast('Insufficient balance', 'error');
            return true;
        }
        const meta = updateBalance(scannedData.amount, `Sent to ${scannedData.senderName}`, 'debit', 'Transfers');
        setPaidMeta(meta);
        return true;
    };

    const copyPaymentCode = async () => {
        try {
            await navigator.clipboard.writeText(qrData);
            toast('Payment code copied', 'success');
        } catch {
            toast('Could not copy', 'error');
        }
    };

    return (
        <div style={{ padding: '16px', paddingBottom: '110px', minHeight: '100vh' }}>
            {mode !== 'scan_qr' && <h1 style={{ textAlign: 'left', margin: '4px 0 16px', fontSize: '24px' }}>Pay</h1>}

            {mode === 'home' && (
                <div style={{ textAlign: 'left' }}>
                    <div className="sb-account-card">
                        <span className="sb-card-label">Paying from · {user?.bankName}</span>
                        <p className="sb-card-balance">{formatINR(balance)}</p>
                        <div className="sb-card-foot">
                            <span className="sb-card-chip">{user?.name} · {maskAccount(user?.accountNo)}</span>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '18px' }}>
                        <button
                            className="sb-btn sb-btn-primary"
                            style={{ flexDirection: 'column', padding: '22px 10px' }}
                            onClick={() => {
                                if (!pin) { toast('Set a Secret Key first', 'info'); startPinSetup(); }
                                else { setMode('scan_qr'); setScanError(''); }
                            }}
                        >
                            <FiCamera size={26} /> Scan &amp; Pay
                        </button>
                        <button
                            className="sb-btn sb-btn-secondary"
                            style={{ flexDirection: 'column', padding: '22px 10px' }}
                            onClick={() => setMode('receive')}
                        >
                            <FiDownload size={26} /> Receive
                        </button>
                    </div>

                    <div className="sb-card" style={{ marginTop: '18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <FiShield size={22} color={pin ? 'var(--success)' : 'var(--danger)'} />
                        <div style={{ flex: 1 }}>
                            <strong style={{ fontSize: '14px' }}>{pin ? 'Secret Key is on' : 'Secret Key not set'}</strong>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                {pin ? 'Payments and app unlock need your PIN.' : 'Set a 4-digit PIN to send money and lock the app.'}
                            </div>
                        </div>
                        <button onClick={startPinSetup} style={{ background: 'var(--surface-2)', color: 'var(--text-primary)', border: 'none', padding: '8px 12px', fontSize: '13px' }}>
                            {pin ? 'Change' : 'Set up'}
                        </button>
                    </div>
                </div>
            )}

            {mode === 'scan_qr' && (
                <div style={{ background: 'black', position: 'fixed', inset: 0, zIndex: 1500, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white', background: 'rgba(0,0,0,0.5)' }}>
                        <h3 style={{ margin: 0 }}>Scan QR code</h3>
                        <button onClick={goHome} aria-label="Close scanner" style={{ background: 'transparent', border: 'none', color: 'white', padding: 4 }}><FiX size={26} /></button>
                    </div>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <Scanner
                            onScan={handleScan}
                            onError={(error) => console.log(error)}
                            components={{ audio: false, onOff: false, torch: false, zoom: false, finder: true }}
                            styles={{ container: { width: '100%', height: '100%' } }}
                        />
                        {scanError && (
                            <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px', background: 'rgba(220,38,38,0.9)', color: 'white', padding: '10px', borderRadius: '12px', textAlign: 'center' }}>
                                {scanError}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {mode === 'set_pin' && (
                <div className="sb-card" style={{ padding: '24px 18px' }}>
                    {pinStep === 'current' && (
                        <PinPad key="current" title="Enter current PIN" subtitle="Verify it's you before changing your Secret Key"
                            onComplete={(p) => {
                                if (!verifyWalletPin(p)) { toast('Incorrect PIN', 'error'); return false; }
                                setPinStep('math');
                                return true;
                            }} />
                    )}
                    {pinStep === 'math' && (
                        <form onSubmit={handleMath}>
                            <h3 style={{ textAlign: 'center', marginTop: 0 }}>{pin ? 'Change' : 'Set'} Secret Key</h3>
                            <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Solve this to prove you&apos;re human!</p>
                            <div style={{ textAlign: 'center', fontSize: '28px', fontWeight: 'bold', margin: '18px 0' }}>{mathProblem.q}</div>
                            <input type="number" inputMode="numeric" value={mathAnswer} onChange={(e) => setMathAnswer(e.target.value)} placeholder="Answer" style={{ ...inputStyle, marginBottom: '16px', textAlign: 'center' }} />
                            <button type="submit" className="sb-btn sb-btn-primary">Continue</button>
                        </form>
                    )}
                    {pinStep === 'new' && (
                        <PinPad key="new" title="Create your PIN" subtitle="Choose 4 digits you'll remember" onComplete={handleNewPin} />
                    )}
                    {pinStep === 'confirm' && (
                        <PinPad key="confirm" title="Confirm your PIN" subtitle="Enter the same 4 digits again" onComplete={handleConfirmPin} />
                    )}
                    <button className="sb-link-btn" style={{ width: '100%', marginTop: '8px' }} onClick={goHome}>Cancel</button>
                </div>
            )}

            {mode === 'receive' && (
                <div className="sb-card" style={{ padding: '20px' }}>
                    <h3 style={{ textAlign: 'center', marginTop: 0 }}>Receive money</h3>
                    {!qrData ? (
                        <form onSubmit={handleGenerateQR}>
                            <label htmlFor="recv-amount" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Amount (₹)</label>
                            <input
                                id="recv-amount"
                                type="number"
                                inputMode="decimal"
                                min="1"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                style={{ ...inputStyle, fontSize: '28px', fontWeight: 700, margin: '6px 0 20px' }}
                            />
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button type="button" className="sb-btn sb-btn-secondary" onClick={goHome}>Cancel</button>
                                <button type="submit" className="sb-btn sb-btn-primary">Generate QR</button>
                            </div>
                        </form>
                    ) : (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ background: 'white', padding: '16px', display: 'inline-block', borderRadius: '16px' }}>
                                <QRCode value={qrData} size={200} />
                            </div>
                            <h2 style={{ color: 'var(--success)', margin: '12px 0 2px' }}>{formatINR(amount)}</h2>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>Ask the sender to scan this QR code</p>
                            <button className="sb-link-btn" onClick={copyPaymentCode}><FiCopy size={13} /> Copy payment code</button>

                            <div className="sb-detail-card" style={{ textAlign: 'left', padding: '14px', marginTop: '10px' }}>
                                <h4 style={{ margin: '0 0 4px' }}>Sender paid?</h4>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 12px' }}>Enter the 4-digit code shown on the sender&apos;s screen to receive the money.</p>
                                <form onSubmit={handleReceiveConfirmation}>
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        value={receiverConfirmCode}
                                        onChange={(e) => setReceiverConfirmCode(e.target.value)}
                                        placeholder="4-digit code"
                                        style={{ ...inputStyle, textAlign: 'center', letterSpacing: '6px', marginBottom: '12px' }}
                                    />
                                    <button type="submit" className="sb-btn sb-btn-primary">Verify &amp; receive</button>
                                </form>
                            </div>
                            <button className="sb-link-btn" onClick={() => { setQrData(null); setAmount(''); }}>Back</button>
                        </div>
                    )}
                </div>
            )}

            {mode === 'confirm_payment' && scannedData && (
                <div className="sb-card" style={{ padding: '24px 18px' }}>
                    {!paidMeta ? (
                        <>
                            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Paying to</p>
                                <h2 style={{ margin: '4px 0' }}>{scannedData.senderName}</h2>
                                <div style={{ fontSize: '44px', fontWeight: 800, margin: '6px 0' }}>{formatINR(scannedData.amount)}</div>
                                <small style={{ color: 'var(--text-secondary)' }}>
                                    From {user?.name} {maskAccount(user?.accountNo)} · Balance {formatINR(balance)}
                                </small>
                            </div>
                            {balance < scannedData.amount ? (
                                <>
                                    <div className="sb-toast sb-toast-error" style={{ width: '100%', marginBottom: '14px' }}>
                                        Insufficient balance for this payment.
                                    </div>
                                    <button className="sb-btn sb-btn-secondary" onClick={goHome}>Cancel</button>
                                </>
                            ) : (
                                <>
                                    <PinPad title="Enter PIN to pay" subtitle="Confirm with your Secret Key" onComplete={handlePayPin} />
                                    <button className="sb-link-btn" style={{ width: '100%', marginTop: '8px' }} onClick={goHome}>Cancel</button>
                                </>
                            )}
                        </>
                    ) : (
                        <SuccessReceipt
                            amount={scannedData.amount}
                            to={scannedData.senderName}
                            tx={{ type: 'debit', amount: scannedData.amount, description: `Sent to ${scannedData.senderName}`, ...paidMeta }}
                            onDone={goHome}
                        >
                            <div style={{ width: '100%', textAlign: 'center', margin: '6px 0' }}>
                                <p style={{ margin: '0 0 6px', fontSize: '13px', color: 'var(--text-secondary)' }}>Tell the receiver this code to verify:</p>
                                <div style={{ background: '#16a34a22', padding: '14px', borderRadius: '14px', fontSize: '34px', fontWeight: 800, color: 'var(--success)', letterSpacing: '8px' }}>
                                    {scannedData.verificationCode}
                                </div>
                            </div>
                        </SuccessReceipt>
                    )}
                </div>
            )}
        </div>
    );
};

export default Wallet;
