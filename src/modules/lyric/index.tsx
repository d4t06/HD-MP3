import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { Center } from "@/components";
import useLyric from "./_hooks/useLyric";
import { LyricStatus } from "../lyric-editor";
import LyricItem from "./LyricItem";
import { useLyricContext, usePlayerContext } from "@/stores";
import { useMemo } from "react";

interface Props {
  className: string;
}

export default function Lyric({ className }: Props) {
  // state
  const {
    playerConfig: { lyricSize },
    audioRef,
    isOpenFullScreen,
    activeTab,
  } = usePlayerContext();

  if (!audioRef.current) throw new Error("audioRef error");

  const { loading, songLyrics, baseLyrics } = useLyricContext();

  const isOpenLyricTab = useMemo(
    () => isOpenFullScreen && activeTab === "Lyric",
    [isOpenFullScreen, activeTab],
  );

  const { currentIndex, lyricRefs } = useLyric({
    audioEle: audioRef.current,
    isActive: isOpenLyricTab,
    lyrics: songLyrics,
    bounded: 0,
  });

  const lyricSizeMap = {
    small: "text-[16px] sm:text-[26px]",
    medium: "text-[20px] sm:text-[30px]",
    large: "text-[26px] sm:text-[46px]",
  };

  const renderItem = () => {
    return songLyrics.map((l, index) => {
      let status: LyricStatus = "coming";

      if (currentIndex === index) status = "active";
      else if (index < currentIndex) status = "done";

      return (
        <LyricItem
          ref={(el) => (lyricRefs.current[index] = el!)}
          status={status}
          key={index}
          text={l.text}
          activeColor="text-[#fff]"
        />
      );
    });
  };

  const classes = {
    container:
      "no-scrollbar pt-10 mask-image overflow-y-auto overflow-x-hidden font-['Inter',system-ui] [&_p:not(.active-lyric)]:opacity-40 [&_p]:mb-5 [&_p:last-child]:mb-[50vh]",
  };

  return (
    <div
      className={`${classes.container} ${
        lyricSizeMap[lyricSize || "medium"]
      } ${className}`}
    >
      {loading && (
        <div className="relative w-full h-full">
          <Center>
            <ArrowPathIcon className="w-7 animate-spin" />
          </Center>
        </div>
      )}

      {!loading && (
        <>
          {songLyrics.length ? (
            renderItem()
          ) : baseLyrics ? (
            <LyricItem
              status="active"
              activeColor="text-white"
              text={baseLyrics}
              className="whitespace-pre-line leading-loose"
            />
          ) : (
            <div className="relative w-full h-full">
              <Center>
                <h1 className="text-[30px] opacity-60">...</h1>
              </Center>
            </div>
          )}
        </>
      )}
    </div>
  );
}
