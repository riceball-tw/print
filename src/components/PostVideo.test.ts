import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import PostVideo from "@/components/PostVideo.astro";

const renderPostVideo = async (props: Record<string, unknown>) => {
  const container = await AstroContainer.create();
  return container.renderToString(PostVideo, { props });
};

describe("PostVideo", () => {
  it("renders a non-autoplay player that loads nothing until played", async () => {
    const html = await renderPostVideo({
      video: {
        src: "https://media.example.test/hello.mp4",
        poster: "https://media.example.test/hello.jpg",
        duration: 167,
      },
      title: "Hello",
    });
    const video = html.match(/<video\b[^>]*>/)?.[0] ?? "";

    expect(video).toContain('src="https://media.example.test/hello.mp4"');
    expect(video).toContain('poster="https://media.example.test/hello.jpg"');
    expect(video).toContain("controls");
    expect(video).toContain('preload="none"');
    expect(video).not.toContain("autoplay");
    expect(video).not.toContain("muted");
    expect(video).not.toContain("loop");
    expect(video).toContain('aria-label="Video version of Hello"');
    expect(html).toContain("Video version");
  });

  it("omits the poster attribute when none is set and localizes the label", async () => {
    const html = await renderPostVideo({
      video: { src: "/videos/hello.mp4" },
      title: "你好",
      lang: "zh-tw",
    });
    const video = html.match(/<video\b[^>]*>/)?.[0] ?? "";

    expect(video).toContain('src="/videos/hello.mp4"');
    expect(video).not.toContain("poster=");
    expect(video).toContain('aria-label="你好 的影片版"');
    expect(html).toContain("影片版");
  });
});
