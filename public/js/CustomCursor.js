"use strict";

export default class CustomCursor {

  constructor(mouseAnker, triggerArea) {
    this.cursorElement = mouseAnker;
    this.triggerArea = triggerArea;

    // Standardmäßig verstecken
    this.cursorElement.style.display = "none";
    this.cursorElement.style.position = "fixed";
    this.addListeners();
  }

  addListeners() {
    this.triggerArea.addEventListener("mouseenter", () => {
      this.cursorElement.style.display = "flex";
      this.triggerArea.style.cursor = "none";
    });

    this.triggerArea.addEventListener("mouseleave", () => {
      this.cursorElement.style.display = "none";
      this.triggerArea.style.cursor = "";
    });

    this.triggerArea.addEventListener("mousemove", (e) => {
      this.cursorElement.style.left = e.clientX + "px";
      this.cursorElement.style.top = e.clientY + "px";
    });
    
  }

}