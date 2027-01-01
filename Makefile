.PHONY: dev front back build build-arm test fmt vet tidy clean

.DEFAULT_GOAL := dev

ifeq ($(OS),Windows_NT)
dev:
	@powershell -NoProfile -Command "\
		[Console]::TreatControlCAsInput = $$true; \
		$$backJob = Start-Job -ScriptBlock { Set-Location '$(CURDIR)'; $(MAKE) -C backend run }; \
		Start-Sleep -Seconds 3; \
		$$frontJob = Start-Job -ScriptBlock { Set-Location '$(CURDIR)/frontend'; npm.cmd run dev }; \
		Write-Host '>>> Pressione Ctrl+C para encerrar Backend e Frontend <<<' -ForegroundColor Cyan; \
		try { \
			while ($$true) { \
				Receive-Job -Job $$backJob, $$frontJob; \
				if ([Console]::KeyAvailable) { \
					$$key = [Console]::ReadKey($$true); \
					if (($$key.Modifiers -band [ConsoleModifiers]::Control) -and ($$key.Key -eq [ConsoleKey]::C)) { break } \
				} \
				Start-Sleep -Milliseconds 150; \
			} \
		} finally { \
			Write-Host '`nEncerrando servidores...' -ForegroundColor Yellow; \
			Stop-Job -Job $$backJob, $$frontJob -ErrorAction SilentlyContinue; \
			Remove-Job -Job $$backJob, $$frontJob -Force -ErrorAction SilentlyContinue; \
			taskkill /IM api.exe /F 2>$$null | Out-Null; \
			Get-CimInstance Win32_Process -Filter \"Name = 'node.exe' AND CommandLine LIKE '%vite%'\" | ForEach-Object { taskkill /PID $$_.ProcessId /T /F 2>$$null | Out-Null }; \
		}"
else
dev:
	@trap 'kill 0' SIGINT; \
	$(MAKE) -C backend run & \
	sleep 3; \
	(cd ./frontend && npm run dev) & \
	wait
endif

# Atalhos individuais
front:
	cd frontend && npm run dev

back:
	$(MAKE) -C backend run

# Delega os comandos existentes diretamente para o Makefile do backend
build build-arm test fmt vet tidy clean:
	$(MAKE) -C backend $@
