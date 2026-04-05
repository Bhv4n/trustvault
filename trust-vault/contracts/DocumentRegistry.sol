// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title DocumentRegistry
 * @dev TrustVault - Blockchain-Based Legal eVault
 * Stores SHA-256 document hashes immutably on Ethereum Sepolia
 */
contract DocumentRegistry {
    struct Document {
        string docHash;      // SHA-256 hash of the document
        string ipfsCID;      // IPFS content identifier
        string fileName;     // Original file name
        address uploader;    // Address that registered the document
        uint256 timestamp;   // Block timestamp of registration
        bool exists;         // Existence flag
    }

    // docHash => Document
    mapping(string => Document) private documents;

    // uploader => array of docHashes
    mapping(address => string[]) private uploaderDocuments;

    // Events
    event DocumentStored(
        string indexed docHash,
        string ipfsCID,
        string fileName,
        address indexed uploader,
        uint256 timestamp
    );

    event DocumentVerified(
        string indexed docHash,
        bool verified,
        address indexed verifier,
        uint256 timestamp
    );

    /**
     * @dev Store a document hash on blockchain
     * @param _docHash SHA-256 hash of the document
     * @param _ipfsCID IPFS CID of the stored document
     * @param _fileName Original file name
     */
    function storeDocument(
        string calldata _docHash,
        string calldata _ipfsCID,
        string calldata _fileName
    ) external returns (bool) {
        require(bytes(_docHash).length > 0, "Hash cannot be empty");
        require(!documents[_docHash].exists, "Document already registered");

        documents[_docHash] = Document({
            docHash: _docHash,
            ipfsCID: _ipfsCID,
            fileName: _fileName,
            uploader: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        uploaderDocuments[msg.sender].push(_docHash);

        emit DocumentStored(_docHash, _ipfsCID, _fileName, msg.sender, block.timestamp);
        return true;
    }

    /**
     * @dev Verify if a document hash exists on blockchain
     * @param _docHash SHA-256 hash to verify
     */
    function verifyDocument(string calldata _docHash) external returns (bool) {
        bool verified = documents[_docHash].exists;
        emit DocumentVerified(_docHash, verified, msg.sender, block.timestamp);
        return verified;
    }

    /**
     * @dev Get document details by hash (read-only)
     */
    function getDocument(string calldata _docHash)
        external
        view
        returns (
            string memory docHash,
            string memory ipfsCID,
            string memory fileName,
            address uploader,
            uint256 timestamp,
            bool exists
        )
    {
        Document memory doc = documents[_docHash];
        return (
            doc.docHash,
            doc.ipfsCID,
            doc.fileName,
            doc.uploader,
            doc.timestamp,
            doc.exists
        );
    }

    /**
     * @dev Get all document hashes uploaded by a specific address
     */
    function getUploaderDocuments(address _uploader)
        external
        view
        returns (string[] memory)
    {
        return uploaderDocuments[_uploader];
    }

    /**
     * @dev Quick existence check without event emission
     */
    function documentExists(string calldata _docHash) external view returns (bool) {
        return documents[_docHash].exists;
    }
}
