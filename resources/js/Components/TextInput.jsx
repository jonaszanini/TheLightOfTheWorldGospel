import PasswordInput from '@/Components/PasswordInput';
import { formControlClass } from '@/lib/formControls';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export default forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, ...props },
    ref,
) {
    const localRef = useRef(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    if (type === 'password') {
        return (
            <PasswordInput
                {...props}
                ref={ref}
                className={className}
                isFocused={isFocused}
            />
        );
    }

    return (
        <input
            {...props}
            type={type}
            className={`${formControlClass} ${className}`.trim()}
            ref={localRef}
        />
    );
});
