package ru.ifmo.se.controller;

import io.micronaut.http.HttpResponse;
import io.micronaut.http.annotation.Controller;
import io.micronaut.http.annotation.Get;
import io.micronaut.scheduling.TaskExecutors;
import io.micronaut.scheduling.annotation.ExecuteOn;

@Controller("/health")
@ExecuteOn(TaskExecutors.BLOCKING)
public class ReadinessController {

    @Get("/readiness")
    public HttpResponse<Void> readiness() {
        return HttpResponse.noContent();
    }
}
