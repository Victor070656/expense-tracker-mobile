import { PlatformPressable } from '@react-navigation/elements';


export function HapticTab({ children, ...props }: { children: React.ReactNode; [key: string]: any }) {
  return (
    <PlatformPressable
      {...props}
      style={{
        opacity: 1,
      }}
    >
      {children}
    </PlatformPressable>
  );
}