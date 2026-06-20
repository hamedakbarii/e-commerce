import Blogs from "@/components/Blogs";
import { Slider } from "@/components/Slider";

export default function Home() {
  return (
    <div className="w-full flex flex-col">
      <Slider />
      <Blogs />
    </div>
  );
}
