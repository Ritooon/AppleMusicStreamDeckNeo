import streamDeck from "@elgato/streamdeck";

import { RepeatAction, ShuffleAction } from "./actions/modes";
import { NowPlayingAction } from "./actions/now-playing";
import { FavoriteAction, NextAction, PlayPauseAction, PreviousAction } from "./actions/playback";
import { PlaylistAction } from "./actions/playlist";
import { VolumeDownAction, VolumeUpAction } from "./actions/volume";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new PlayPauseAction());
streamDeck.actions.registerAction(new NextAction());
streamDeck.actions.registerAction(new PreviousAction());
streamDeck.actions.registerAction(new FavoriteAction());
streamDeck.actions.registerAction(new VolumeUpAction());
streamDeck.actions.registerAction(new VolumeDownAction());
streamDeck.actions.registerAction(new ShuffleAction());
streamDeck.actions.registerAction(new RepeatAction());
streamDeck.actions.registerAction(new PlaylistAction());
streamDeck.actions.registerAction(new NowPlayingAction());

streamDeck.connect();
