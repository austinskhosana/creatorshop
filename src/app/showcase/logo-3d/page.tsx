import { Logo3D } from "@/components/atoms/Logo3D";

export default function Logo3DShowcasePage() {
  return (
    <main className="grid min-h-screen place-items-center overflow-hidden bg-white">
      <div data-recording-stage="creator-3d-logo" className="grid aspect-square w-screen max-w-[1080px] place-items-center bg-white">
        <Logo3D
          className="h-[34rem] w-[34rem]"
          spinSpeed={0.9}
          baseRotation={[-0.38, -0.45, 0.18]}
          accentColor="#A3FF38"
        />
      </div>
    </main>
  );
}
