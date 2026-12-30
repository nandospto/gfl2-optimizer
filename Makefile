.PHONY: dev front back build build-arm test fmt vet tidy clean

.DEFAULT_GOAL := dev

ifeq ($(OS),Windows_NT)
dev:
	powershell -NoProfile -Command "\
		$$back = Start-Process -FilePath '$(MAKE)' -ArgumentList '-C', 'backend', 'run' -NoNewWindow -PassThru; \
		Start-Sleep -Seconds 3; \
		try { \
			Set-Location './frontend'; \
			npm.cmd run dev; \
		} finally { \
			if ($$back -and -not $$back.HasExited) { taskkill /PID $$back.Id /T /F 2>$$null } \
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
	cd backend && go $(MAKE) -C backend run

# Delega os comandos existentes diretamente para o Makefile do backend
build build-arm test fmt vet tidy clean:
	$(MAKE) -C backend $@
