{
  description = "Static GitHub Pages portfolio for lluz55 public repositories";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { self, nixpkgs, ... }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };

      sitePackage = pkgs.stdenvNoCC.mkDerivation {
        pname = "dl-landing";
        version = "0.1.0";
        src = ./.;
        dontBuild = true;
        installPhase = ''
          runHook preInstall
          mkdir -p "$out"
          cp index.html styles.css app.js projects.yaml "$out"/
          runHook postInstall
        '';
      };

      serveScript = pkgs.writeShellApplication {
        name = "dl-landing-serve";
        runtimeInputs = [ pkgs.python3 ];
        text = ''
          exec python3 ${self}/serve.py --default-directory ${sitePackage} --host 127.0.0.1 --port 8000 "$@"
        '';
      };

      devScript = pkgs.writeShellApplication {
        name = "dl-landing-dev";
        runtimeInputs = [ pkgs.python3 ];
        text = ''
          exec python3 serve.py --default-directory . --hot --port 8000
        '';
      };

      updateScript = pkgs.writeShellApplication {
        name = "dl-landing-update";
        runtimeInputs = [ pkgs.gh pkgs.python3 ];
        text = ''
          exec python3 ${self}/update_projects.py "$@"
        '';
      };
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        packages = with pkgs; [
          gh
          nodejs
          python3
        ];
      };

      packages.${system} = {
        default = sitePackage;
        site = sitePackage;
        serve = serveScript;
        dev = devScript;
        update = updateScript;
      };

      apps.${system} = {
        default = {
          type = "app";
          program = "${serveScript}/bin/dl-landing-serve";
        };

        serve = {
          type = "app";
          program = "${serveScript}/bin/dl-landing-serve";
        };

        dev = {
          type = "app";
          program = "${devScript}/bin/dl-landing-dev";
        };

        update = {
          type = "app";
          program = "${updateScript}/bin/dl-landing-update";
        };
      };

      nixosModules.default =
        { lib, config, pkgs, ... }:
        let
          cfg = config.services.dl-landing;
          serve = self.packages.${pkgs.stdenv.hostPlatform.system}.serve;
        in
        {
          options.services.dl-landing = {
            enable = lib.mkEnableOption "dl_landing static portfolio site";

            package = lib.mkOption {
              type = lib.types.package;
              default = self.packages.${pkgs.stdenv.hostPlatform.system}.default;
              defaultText = lib.literalExpression "inputs.dl-landing.packages.\${pkgs.stdenv.hostPlatform.system}.default";
              description = "Static site package to serve.";
            };

            host = lib.mkOption {
              type = lib.types.str;
              default = "127.0.0.1";
              description = "Address used by the HTTP server.";
            };

            port = lib.mkOption {
              type = lib.types.port;
              default = 8000;
              description = "Port used by the HTTP server.";
            };

            openFirewall = lib.mkOption {
              type = lib.types.bool;
              default = false;
              description = "Whether to open the configured TCP port in the firewall.";
            };
          };

          config = lib.mkIf cfg.enable {
            systemd.services.dl-landing = {
              description = "dl_landing static portfolio site";
              wantedBy = [ "multi-user.target" ];
              after = [ "network.target" ];
              serviceConfig = {
                DynamicUser = true;
                ExecStart = "${serve}/bin/dl-landing-serve --host ${cfg.host} --port ${toString cfg.port} --directory ${toString cfg.package}";
                Restart = "on-failure";
                RestartSec = "5s";
              };
            };

            networking.firewall.allowedTCPPorts = lib.mkIf cfg.openFirewall [ cfg.port ];
          };
        };

      homeManagerModules.default =
        { lib, config, ... }:
        let
          cfg = config.services.dl-landing-sync;
        in
        {
          options.services.dl-landing-sync = {
            enable = lib.mkEnableOption "periodic GitHub sync for dl_landing";
            projectsFile = lib.mkOption {
              type = lib.types.str;
              description = "Absolute path to projects.yaml";
            };
            calendar = lib.mkOption {
              type = lib.types.str;
              default = "daily";
              description = "systemd OnCalendar value (e.g. \"daily\", \"*-*-* 06:00:00\")";
            };
          };

          config = lib.mkIf cfg.enable {
            systemd.user.services.dl-landing-sync = {
              Unit = {
                Description = "Sync dl_landing projects.yaml with GitHub";
                Wants = [ "network-online.target" ];
                After = [ "network-online.target" ];
              };
              Service = {
                Type = "oneshot";
                ExecStart = "${updateScript}/bin/dl-landing-update ${cfg.projectsFile}";
              };
            };

            systemd.user.timers.dl-landing-sync = {
              Unit.Description = "Sync dl_landing projects.yaml with GitHub (timer)";
              Timer = {
                OnCalendar = cfg.calendar;
                Persistent = true;
              };
              Install.WantedBy = [ "timers.target" ];
            };
          };
        };
    };
}
