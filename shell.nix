let 
  pkgs = import <nixpkgs> {};
in
pkgs.mkShell {
  buildInputs = with pkgs; [
    nodejs_24
    yarn
    claude-code
  ];
}


