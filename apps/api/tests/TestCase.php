<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    // Transmet l entete Host sous forme d en-tete proxy X-Forwarded-Host
    // afin que Symfony Request::create() n ecrase pas le sous-domaine de test avec localhost
    protected function transformHeadersToServerVars(array $headers)
    {
        $server = parent::transformHeadersToServerVars($headers);

        foreach ($headers as $name => $value) {
            if (strcasecmp($name, "Host") === 0) {
                $server["HTTP_X_FORWARDED_HOST"] = $value;
                $server["HTTP_X_ORIGINAL_HOST"] = $value;
                $server["HTTP_HOST"] = $value;
            }
        }

        return $server;
    }
}
