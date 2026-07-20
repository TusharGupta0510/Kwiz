package com.mxkahoot.sharing;

/** Access level granted to recipients of a shared quiz. The owner always keeps full control. */
public enum SharePermission {
    VIEW,   // can see and host/play the quiz, not edit it
    EDIT    // can also edit the quiz (collaborate)
}
