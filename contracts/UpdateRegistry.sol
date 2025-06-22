// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract UpdateRegistry {
    struct Update {
        string ipfsHash;
        string merkleRoot;
        string version;
        string parentVersion;
        address uploader;
        uint256 timestamp;
    }

    mapping(string => Update) public updates;
    string[] public versionList;

    mapping(address => bool) public admins;

    event UpdatePublished(
        string version,
        string ipfsHash,
        string merkleRoot,
        string parentVersion,
        address uploader
    );
    event AdminAdded(address admin);

    modifier onlyAdmin() {
        require(admins[msg.sender], "Only admin can perform this action");
        _;
    }

    constructor() {
        admins[msg.sender] = true;	
        emit AdminAdded(msg.sender);
    }

    function addAdmin(address newAdmin) public onlyAdmin {
        require(!admins[newAdmin], "Already an admin");
        admins[newAdmin] = true;
        emit AdminAdded(newAdmin);
    }

    function publishUpdate(
        string memory version,
        string memory ipfsHash,
        string memory merkleRoot,
        string memory parentVersion
    ) public onlyAdmin {
        require(
            bytes(updates[version].ipfsHash).length == 0,
            "Version already exists"
        );
         if (bytes(parentVersion).length != 0) {
        require(bytes(updates[parentVersion].ipfsHash).length != 0, "Parent version does not exist");
    }

        updates[version] = Update(
            ipfsHash,
            merkleRoot,
            version,
            parentVersion,
            msg.sender,
            block.timestamp
        );
        versionList.push(version);

        emit UpdatePublished(version, ipfsHash, merkleRoot, parentVersion, msg.sender);
    }

    function getUpdate(
        string memory version
    ) public view returns (Update memory) {
        return updates[version];
    }

    function getAllVersions() public view returns (string[] memory) {
        return versionList;
    }

    function checkAdmin(address user) public view returns (bool) {
        return admins[user];
    }
}

