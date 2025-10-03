npm-%:
	docker compose exec -it web npm $(subst npm-,,$@) $(filter-out $@,$(MAKECMDGOALS))
%:
	@: