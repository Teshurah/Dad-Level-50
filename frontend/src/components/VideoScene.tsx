import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { stopMusic } from "../game/audio";
import { PixelText } from "./RetroUI";
import { COLORS } from "../game/colors";

// Full-screen cutscene video player. Plays `sources` in order, then calls onDone.
// Background game music is stopped while the scene plays.
export function VideoScene({ sources, onDone, testID }: { sources: string[]; onDone: () => void; testID?: string }) {
  const idxRef = useRef(0);
  const doneRef = useRef(false);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  readyRef.current = ready;
  const player = useVideoPlayer(sources[0], (p) => {
    p.loop = false;
  });

  useEffect(() => {
    stopMusic();
    // play from an effect — the view may not exist yet inside the setup callback (web)
    const t = setTimeout(() => {
      try {
        player.play();
      } catch {}
    }, 150);
    return () => clearTimeout(t);
  }, [player]);

  useEffect(() => {
    const sub = player.addListener("playToEnd", () => {
      if (idxRef.current + 1 < sources.length) {
        idxRef.current += 1;
        player.replaceAsync(sources[idxRef.current]).then(() => player.play());
      } else if (!doneRef.current) {
        doneRef.current = true;
        onDone();
      }
    });
    const sub2 = player.addListener("statusChange", ({ status }) => {
      if (status === "readyToPlay") setReady(true);
      if (status === "error") {
        // Video failed to load (offline / link expired): move on instead of freezing
        if (idxRef.current + 1 < sources.length) {
          idxRef.current += 1;
          player.replaceAsync(sources[idxRef.current]).then(() => player.play()).catch(() => {});
        } else if (!doneRef.current) {
          doneRef.current = true;
          onDone();
        }
      }
    });
    // Safety net: if nothing is playable after 12s, skip the scene
    const failTimer = setTimeout(() => {
      if (!doneRef.current && !readyRef.current) {
        doneRef.current = true;
        onDone();
      }
    }, 12000);
    return () => {
      sub.remove();
      sub2.remove();
      clearTimeout(failTimer);
    };
  }, [player]); // eslint-disable-line

  return (
    <View style={styles.container} testID={testID ?? "video-scene"}>
      {!ready ? (
        <PixelText size={11} color={COLORS.uiTextDim} style={styles.loadingText}>
          LOADING VIDEO...
        </PixelText>
      ) : null}
      <VideoView
        player={player}
        style={{ width: "100%", height: "100%" }}
        contentFit="contain"
        nativeControls={false}
      />
      <Pressable
        testID="btn-skip-video"
        onPress={() => {
          if (!doneRef.current) {
            doneRef.current = true;
            onDone();
          }
        }}
        style={styles.skip}
      >
        <PixelText size={10}>SKIP ▶</PixelText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, backgroundColor: "#000", zIndex: 90 },
  loadingText: { position: "absolute", alignSelf: "center", top: "48%" },
  skip: {
    position: "absolute",
    top: 16,
    right: 18,
    backgroundColor: "rgba(26,17,40,0.85)",
    borderWidth: 2,
    borderColor: COLORS.uiBorder,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: "center",
    zIndex: 95,
  },
});
