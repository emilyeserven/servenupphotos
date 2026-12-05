import { HeartIcon, HeartOffIcon } from "lucide-react";
import { like, unlike } from "#utils/likes";
import type {
  PhotoViewerExtension,
  PhotoViewerPop,
} from "@servenup/portfolio/src/utils/photo-viewer-extension";

/** The heart that pops over the photo when it's liked. */
const LIKED: PhotoViewerPop = { icon: HeartIcon, filled: true };

/** The crossed out heart that pops over the photo when it's unliked. */
const UNLIKED: PhotoViewerPop = { icon: HeartOffIcon };

/** Likes the photo, saying the filled heart pops over it. */
function likePhoto(photo: { id: number }): PhotoViewerPop {
  like(photo.id);
  return LIKED;
}

/** Unlikes the photo, saying the crossed out heart pops over it. */
function unlikePhoto(photo: { id: number }): PhotoViewerPop {
  unlike(photo.id);
  return UNLIKED;
}

/**
 * Liking in the photo viewer: a double tap likes the photo, and Lightroom's pick keys, Z and X,
 * like and unlike it, each popping a heart (or a crossed out one) over the photo, so it shows even
 * while the details are hidden.
 */
export const viewerLikes: PhotoViewerExtension = {
  onDoubleTap: likePhoto,
  keys: { z: likePhoto, Z: likePhoto, x: unlikePhoto, X: unlikePhoto },
};
