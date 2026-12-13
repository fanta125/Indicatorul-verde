"use client";

import { useState } from "react";

export default function OverlayBox({displayOverlay=false}) {
    const [showOverlay, setShowOverlay] = useState(displayOverlay);

    return (
        <div>
            <button onClick={() => setShowOverlay(true)}>
                Open form
            </button>

            {showOverlay && (
                <div className="overlay">
                    <div className="modal">
                        <button onClick={() => setShowOverlay(false)}>
                            X
                        </button>
                        
                        <h1>Report Form</h1>
                        <p>Your form content goes here.</p>
                    </div>
                </div>
            )}
        </div>
    );
}