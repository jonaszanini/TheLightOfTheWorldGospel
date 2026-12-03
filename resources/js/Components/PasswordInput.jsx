import { formControlClass } from '@/lib/formControls';
import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

export default forwardRef(function PasswordInput(
    { className = '', isFocused = false, autoComplete, ...props },
    ref,
) {
    const [visible, setVisible] = useState(false);
    const localRef = useRef(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    const controlClass = `${formControlClass} pr-12 ${className}`.trim();

    const toggle = () => setVisible((current) => !current);

    return (
        <div className="relative">
            <input
                {...props}
                ref={localRef}
                type={visible ? 'text' : 'password'}
                autoComplete={autoComplete}
                className={controlClass}
            />
            <button
                type="button"
                onClick={toggle}
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                className="absolute inset-y-0 right-0 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-r-xl text-ink/70 transition-colors hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ochre/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
                {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
            </button>
        </div>
    );
});