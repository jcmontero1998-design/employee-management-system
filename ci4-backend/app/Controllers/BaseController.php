<?php

namespace App\Controllers;

use CodeIgniter\Controller;
use CodeIgniter\HTTP\CLIRequest;
use CodeIgniter\HTTP\IncomingRequest;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use CodeIgniter\RESTful\ResourceController;
use Psr\Log\LoggerInterface;

/**
 * Class BaseController
 *
 * BaseController provides a convenient place for loading components
 * and performing functions that are needed by all your controllers.
 * Extend this class in any new controllers:
 *     class Home extends BaseController
 *
 * For security be sure to declare any new methods as protected or private.
 */
abstract class BaseController extends ResourceController
{
    /**
     * Instance of the main Request object.
     *
     * @var CLIRequest|IncomingRequest
     */
    protected $request;

    /**
     * An array of helpers to be loaded automatically upon
     * class instantiation. These helpers will be available
     * to all other controllers that extend BaseController.
     *
     * @var array
     */
    protected $helpers = [];

    /**
     * Be sure to declare properties for any property fetch you initialized.
     * The creation of dynamic property is deprecated in PHP 8.2.
     */
    // protected $session;

    /**
     * Constructor.
     */
    protected $db;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        // Do Not Edit This Line
        parent::initController($request, $response, $logger);

        // Preload any models, libraries, etc, here.

        // E.g.: $this->session = \Config\Services::session();
        $this->db = \Config\Database::connect();
    }

    // Optional: global method wrapper
    protected function handleTransaction(callable $fn)
    {
        try {
            return $fn();
        } catch (\Throwable $e) {
            // rollback any DB transaction
            if ($this->db && $this->db->transStatus() !== false) {
                $this->db->transRollback();
            }

            // log the error
            log_message('error', $e->getMessage());

            // send JSON response or redirect
            return $this->response
                ->setStatusCode(500)
                ->setJSON(['message' => 'Internal Server Error']);
        }
    }

    public function formatFullname($employee, $format = 'last_first_middle')
    {
        $firstname = $employee['firstname'];
        $middlename = $employee['middlename'];
        $lastname = $employee['lastname'];
        $extension = isset($employee['extension']) ? $employee['extension'] : '';


        switch ($format) {
            case 'first_middle_last':
                $fullname = $firstname;
                if ($middlename) $fullname .= " " . substr($middlename, 0, 1) . ".";
                $fullname .= " $lastname";
                break;

            case 'first_last':
                $fullname = "$firstname $lastname";
                break;
            case 'initial':
                $fullname = substr($firstname, 0, 1) . substr($middlename, 0, 1) . substr($lastname, 0, 1);
                break;
            case 'last_first':
                $fullname = "$lastname, $firstname";
                if ($middlename) $fullname .= " $middlename";
                break;
            default:
                $fullname = "$lastname";
                if ($extension) $fullname .= " $extension.";
                $fullname .= ", $firstname";
                if ($middlename) $fullname .= " $middlename";
                break;
        }
        return $fullname;
    }
}
